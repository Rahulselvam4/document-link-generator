const { S3Client, GetObjectCommand, PutObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");

const s3Client = new S3Client({ region: 'ap-south-1' });

const BUCKET_NAME = 'rahul-docs-bucket';
const UPLOAD_EXPIRY = 900; // 15 minutes for upload
const ACCESS_EXPIRY = 3600; // 1 hour for document access

exports.handler = async (event) => {
    try {
        const { filename, filetype } = event;
        
        if (!filename || !filetype) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: 'Missing filename or filetype' })
            };
        }

        // Generate unique key for the file
        const fileKey = `documents/${Date.now()}-${filename}`;
        
        // Generate presigned PUT URL for uploading
        const putCommand = new PutObjectCommand({
            Bucket: BUCKET_NAME,
            Key: fileKey,
            ContentType: filetype
        });
        
        const uploadUrl = await getSignedUrl(s3Client, putCommand, { expiresIn: UPLOAD_EXPIRY });
        
        // Generate presigned GET URL for accessing the document
        const getCommand = new GetObjectCommand({
            Bucket: BUCKET_NAME,
            Key: fileKey
        });
        
        const accessUrl = await getSignedUrl(s3Client, getCommand, { expiresIn: ACCESS_EXPIRY });
        
        // Calculate expiry timestamp
        const expiresAt = new Date(Date.now() + (ACCESS_EXPIRY * 1000)).toISOString();
        
        return {
            statusCode: 200,
            body: JSON.stringify({
                uploadUrl: uploadUrl,    // For uploading the file
                accessUrl: accessUrl,    // For accessing/downloading the file
                fileKey: fileKey,
                expiresAt: expiresAt,
                message: 'URLs generated successfully'
            })
        };
        
    } catch (error) {
        console.error('Error generating presigned URLs:', error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: 'Failed to generate presigned URLs' })
        };
    }
};