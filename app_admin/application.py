import os
import pymysql
import boto3
from flask import Flask, jsonify

application = Flask(__name__)

# Konfigurasi Database RDS
DB_HOST = os.environ.get('DB_HOST', 'localhost')
DB_USER = os.environ.get('DB_USER', 'admin')
DB_PASS = os.environ.get('DB_PASS', 'password')
DB_NAME = os.environ.get('DB_NAME', 'logistics')

# Konfigurasi EFS mount point
EFS_MOUNT_PATH = '/mnt/efs/logistics_shared'

def get_db_connection():
    try:
        connection = pymysql.connect(
            host=DB_HOST, user=DB_USER, password=DB_PASS, database=DB_NAME,
            cursorclass=pymysql.cursors.DictCursor
        )
        return connection
    except Exception as e:
        print(f"Error Database Connectivity: {e}")
        return None

@application.route('/')
def home():
    return "<h1>Admin Portal Logistik Berbasis Python</h1><p>Amazon Linux 2023 - Elastic Beanstalk</p>"

@application.route('/write-log')
def write_shared_log():
    """Endpoint yang mendemonstrasikan penulisan log secara terdistribusi ke EFS"""
    try:
        os.makedirs(EFS_MOUNT_PATH, exist_ok=True)
        log_file = os.path.join(EFS_MOUNT_PATH, 'system_access.log')
        with open(log_file, 'a') as f:
            f.write("Admin melakukan akses ke sistem master data. \n")
        return jsonify({"message": f"Berhasil menulis ke EFS lokal di {log_file}"}), 200
    except Exception as e:
        return jsonify({"error": str(e), "note": "Pastikan EFS /mnt/efs/logistics_shared telah ter-mount dengan benar di Beanstalk Configuration"}), 500

@application.route('/health')
def health():
    conn = get_db_connection()
    if conn:
        conn.close()
        return jsonify({"status": "healthy", "service": "Admin Master Data Ready"}), 200
    return jsonify({"status": "unhealthy", "service": "Database down"}), 500

if __name__ == '__main__':
    application.run(host='0.0.0.0', port=8080)
