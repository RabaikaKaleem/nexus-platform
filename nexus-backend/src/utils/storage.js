const fs = require('fs');
const path = require('path');
const multer = require('multer');
const multerS3 = require('multer-s3');
const { S3Client } = require('@aws-sdk/client-s3');
const { v4: uuid } = require('uuid');

const driver = process.env.STORAGE_DRIVER || 'local';

let upload;

if (driver === 's3') {
  const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });

  upload = multer({
    storage: multerS3({
      s3,
      bucket: process.env.S3_BUCKET,
      contentType: multerS3.AUTO_CONTENT_TYPE,
      key: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `documents/${req.user._id}/${uuid()}${ext}`);
      },
      acl: 'private',
    }),
    limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  });
} else {
  const dir = process.env.UPLOAD_DIR || './uploads';
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  upload = multer({
    storage: multer.diskStorage({
      destination: (_req, _file, cb) => cb(null, dir),
      filename: (_req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${uuid()}${ext}`);
      },
    }),
    limits: { fileSize: 25 * 1024 * 1024 },
  });
}

function fileToStorage(req, file) {
  if (driver === 's3') {
    return {
      driver: 's3',
      key: file.key,
      bucket: file.bucket,
      url: file.location,
    };
  }
  return {
    driver: 'local',
    key: file.path,
    url: `${req.protocol}://${req.get('host')}/uploads/${path.basename(file.path)}`,
  };
}

module.exports = { upload, fileToStorage, driver };
