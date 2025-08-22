const express = require('express');
const cors = require('cors');
const AWS = require('aws-sdk');
const logToDynamoDB = require('./dynamodbLogger');

const app = express();

// Enable CORS
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json());

// Configure Lambda
const lambda = new AWS.Lambda({
  region: 'ap-south-1'
});

app.post('/generate-url', async (req, res) => {
  const { filename, filetype } = req.body;

  if (!filename || !filetype) {
    return res.status(400).json({ error: 'Missing filename or filetype' });
  }

  const payload = { filename, filetype };

  const params = {
    FunctionName: 'generatePresignedUrl',
    Payload: JSON.stringify(payload)
  };

  try {
    const lambdaResponse = await lambda.invoke(params).promise();
    console.log(" Lambda response:", lambdaResponse);

    const responsePayload = JSON.parse(lambdaResponse.Payload);

    let uploadUrl, accessUrl, fileKey, expiresAt;

    if (responsePayload.statusCode === 200) {
      const parsedBody = JSON.parse(responsePayload.body);
      uploadUrl = parsedBody.uploadUrl;
      accessUrl = parsedBody.accessUrl;  // This is the shareable link
      fileKey = parsedBody.fileKey;
      expiresAt = parsedBody.expiresAt;
    } else {
      return res.status(500).json({ error: 'Invalid Lambda response' });
    }

    // Generate unique document ID and log to DynamoDB
    const documentId = `doc-${Date.now()}`;
    await logToDynamoDB({ 
      documentId, 
      filename,
      fileKey,
      accessUrl,  // Store the access URL, not upload URL
      expiresAt 
    });

    res.json({ 
      message: 'Presigned URLs generated', 
      uploadUrl,    // Frontend uses this to upload
      accessUrl,    // This is the shareable link
      documentId,
      expiresAt 
    });
  } catch (err) {
    console.error('Lambda invoke error:', err);
    res.status(500).json({ error: 'Error generating URLs' });
  }
});



app.listen(4000, () => {
  console.log(' Server is running on http://localhost:4000');
});