const AWS = require('aws-sdk');

const dynamodb = new AWS.DynamoDB.DocumentClient({
  region: 'ap-south-1'
});

const tableName = 'DocumentLinks';

async function logToDynamoDB({ documentId, filename, fileKey, accessUrl, expiresAt }) {
  const params = {
    TableName: tableName,
    Item: {
      documentId,
      filename,
      fileKey,
      accessUrl,      // Store the access URL (shareable link)
      expiresAt,
      uploadedAt: new Date().toISOString()
    }
  };

  try {
    await dynamodb.put(params).promise();
    console.log('Logged to DynamoDB successfully');
  } catch (error) {
    console.error('DynamoDB log error:', error);
  }
}

module.exports = logToDynamoDB;