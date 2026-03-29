const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const dynamo = DynamoDBDocumentClient.from(client);
const tableName = "DeliveryTracking";

exports.handler = async (event) => {
    // Dipanggil oleh AWS Step Functions
    try {
        const payload = event.body ? JSON.parse(event.body) : event;
        const trackingId = payload.tracking_id || `LOG-${Date.now()}`;
        
        await dynamo.send(
            new PutCommand({
                TableName: tableName,
                Item: {
                    tracking_id: trackingId,
                    driver_name: payload.driver_name || "Anonymous Courier",
                    location_lat_long: payload.location || "0.0, 0.0",
                    status: payload.status || "IN_TRANSIT",
                    updated_at: new Date().toISOString()
                },
            })
        );
        
        return { 
            statusCode: 200, 
            message: "Data lokasi berhasil disimpan ke DynamoDB",
            tracking_id: trackingId,
            delivery_status: payload.status || "IN_TRANSIT"
        };
    } catch (err) {
        throw new Error(err.message);
    }
};
