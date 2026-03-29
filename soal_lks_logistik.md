# Ujian Praktik LKS Cloud Computing AWS 2026
**Tingkat: Sangat Mahir (Very Advanced) | Skenario: "Sistem Logistik & Pelacakan Paket Terpusat"**

## 1. Deskripsi Studi Kasus
Perusahaan logistik nasional menugaskan Anda merancang arsitektur Cloud mutakhir untuk menangani *Traffic* liburan akhir tahun. 
Terdapat 2 modul krusial:
- **Modul Pusat Admin (Python)**: Berjalan di server secara dinamis untuk mengelola data master kurir (RDS) dan menyimpan log sistem terpusat antar-server.
- **Modul Pelacakan Kurir (Node.js)**: API *Serverless* untuk kurir lapangan melakukan *update* lokasi dan bukti pengiriman paket dengan skalabilitas jutaan klik per detik.

## 2. Persyaratan & Spesifikasi Teknis (Wajib Sesuai Kisi-Kisi AWS)

### A. Compute & Operating System
- **Amazon Linux 2023**: Platform dasar AMI yang wajib dirender pada mesin komputasi.
- **Elastic Cloud Compute (EC2) & Elastic Beanstalk**: Deploy aplikasi **Python (Flask)** sebagai *Admin Dashboard* menggunakan layanan Elastic Beanstalk. 
- **Load Balancing & Auto Scaling**: Beanstalk harus dikonfigurasi menggunakan *Application Load Balancer*. Atur *Auto Scaling Group* minimal 2 dan maksimal 5 EC2 Instances, terpicu (*triggered*) jika metrik NetworkOut melebihi kapasitas tertentu.
- **AWS Lambda**: Deploy layanan *Backend API* pengiriman berbasis **Node.js** ke Lambda.

### B. Networking, Content Delivery, & Security
- **Virtual Private Cloud (VPC)**: Ciptakan VPC dengan arsitektur 3-Tier/2-Tier:
  - *Public Subnet*: Untuk Load Balancer, NAT Gateway, dan Internet Gateway.
  - *Private Subnet*: Untuk EC2 (Beanstalk), Lambda, RDS, dan EFS (Tanpa IP Publik).
- **API Gateway**: Buat REST API untuk *Endpoint Tracking* yang dapat diakses dari luar.
- **Security & Network**: Terapkan *Security Group* ketat secara berlapis. 
- **Identity Access Management (IAM)**: Wajib menerapkan *Least Privilege Policy* pada EC2 Instance Profile dan Lambda Execution Role.

### C. Database & Storage Architecture
- **Relational Database System (RDS)**: Gunakan PostgreSQL atau MySQL (Multi-AZ) pada *Private Subnet* sebagai tempat penyimpanan data Master.
- **DynamoDB**: Simpan koordinat lokasi kurir & log pergerakan logistik dengan latensi milidetik (*On-Demand capacity*).
- **Amazon EFS (Elastic File System)**: Buat dan *Mounting* file sistem ini ke semua node EC2 Elastic Beanstalk agar mereka dapat berbagi konfigurasi rahasia atau log sistem bersama.
- **Amazon S3**: Gunakan bucket S3 untuk menampung gambar "Bukti Foto Pengiriman" dari kurir.
- **S3 Glacier**: Konfigurasikan *Lifecycle Rule* otomatis: Pindahkan foto-foto bukti S3 ke kelas *Glacier Flexible Retrieval* jika umur foto telah melampaui 14 hari.
- **AWS Backup**: Lindungi RDS, EFS, dan DynamoDB dengan satu *Backup Plan* harian otomatis (Retention 7 Hari).

### D. Application Integration & Management
- **AWS Step Functions**: Orkestrasikan logika API Gateway -> Step Functions -> Lambda Node.js. *State Machine* memvalidasi paket, lalu melempar state *Success/Fail*.
- **Amazon Simple Notification Service (SNS)**: Saluran komunikasi via Email bagi Manajer Logistik jika ada anomali.
- **Amazon EventBridge**: Buat *Rule* untuk mendengarkan antrean event AWS. Jika instance EC2 Beanstalk mati mendadak, picu notifikasi EventBridge ke SNS.
- **CloudWatch**: Bangun Dashboard untuk menyatukan metrik utilisasi CPU, Alarm ketika API Gateway menembakkan *5xx Error*, dan log sistem (Log Group).
- **AWS CloudFormation**: Setidaknya arsitektur awal VPC beserta subnets *deploy* wajib menggunakan file deklaratif *Infrastructure as Code* (IaC).

### E. Frontend CI/CD
- **Github & AWS Amplify**: Deploy sebuah aplikasi portal antarmuka logistik berbasis Node.js/HTML secara terotomatisasi (*Continuous Delivery*) dengan mereferensikan master branch dari repositori Github.

---

## 3. Workflow Implementasi Peserta Lomba

1. **Persiapan (Git/GitHub)**: Buat repo baru, unggah _source code_ dari direktori `frontend_web`, `app_admin`, `lambda_tracking`.
2. **Setup Substrat Infrastruktur (CloudFormation & VPC)**: Jalankan file YAML untuk membuat VPC, IGW, NAT, dan Route Tables.
3. **Penyimpanan Terdistribusi & Database**: 
   - *Create* target EFS di setiap zona ketersediaan *Private Subnet*.
   - *Create* RDS dan DynamoDB Table `DeliveryTracking` (Partition Key: `tracking_id`).
   - Jadwalkan *AWS Backup* menggunakan *Tags*.
4. **Backend Server-Based (Python/Beanstalk)**: 
   - Deploy ZIP source code Beanstalk, pastikan platformnya "Python 3.x pada Amazon Linux 2023".
   - Inject kredensial RDS, S3, dan script integrasi EFS ke EBS secara otomatis.
5. **Backend Serverless (Node.js/Step Functions)**:
   - Buat Lambda Node.js di Private Subnet, pasang IAM Role untuk S3 & DynamoDB.
   - Setup AWS Step Functions untuk menyambungkan skrip aliran data Node.js dengan logika status paket.
   - Paparkan orkestrasi ini via API Gateway REST API.
6. **Perlindungan Jangka Panjang (S3, CloudWatch, SNS, EventBridge)**:
   - Setup log alarm, transisi Glacier (14hr), dan sistem trigger event.
7. **Frontend Otomasi (Amplify)**: Hubungkan repo Github Anda via AWS Amplify untuk langsung merender web server Logistik bagi diuji oleh juri pengawas.
