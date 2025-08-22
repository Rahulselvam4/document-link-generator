const AWS = require('aws-sdk');

// Set region
AWS.config.update({ region: 'ap-south-1' }); // Make sure this matches your Lambda's region

const lambda = new AWS.Lambda();

async function invokeLambda(filename) {
  const payload = {
    filename,
  };

  const params = {
    FunctionName: 'generatePresignedUrl', // Your Lambda name
    InvocationType: 'RequestResponse',
    Payload: JSON.stringify(payload),
  };

  try {
    const data = await lambda.invoke(params).promise();
    const responsePayload = JSON.parse(data.Payload);
    return responsePayload;
  } catch (err) {
    console.error('Lambda invoke error:', err);
    throw err;
  }
}

module.exports = invokeLambda;
