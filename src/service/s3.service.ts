import {
  PutObjectCommand,
  S3Client,
  ObjectCannedACL,
  GetObjectCommand,
  ListObjectsCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import {
  AWS_ACCESS_KEY,
  AWS_BUCKET_NAME,
  AWS_REGION,
  AWS_SECRET_KEY,
} from "../config/config.service";
import { StoreEnum } from "../common/enum/multer.enum";
import { Upload } from "@aws-sdk/lib-storage/dist-types/Upload";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner/dist-types/getSignedUrl";

export class S3Service {
  private readonly client: S3Client;

  constructor() {
    this.client = new S3Client({
      region: String(AWS_REGION),
      credentials: {
        accessKeyId: String(AWS_ACCESS_KEY),
        secretAccessKey: String(AWS_SECRET_KEY),
      },
    });
  }

  async uploadFile({
    ACL = ObjectCannedACL.private,
    path = "General",
    file,
    store_type = StoreEnum.memory,
  }: {
    ACL?: ObjectCannedACL;
    path?: string;
    file: Express.Multer.File;
    store_type?: StoreEnum;
  }) {
    const command = new PutObjectCommand({
      Bucket: String(AWS_BUCKET_NAME),
      ACL,
      Key: `social_media_app/${path}/${randomUUID()}__${file.originalname}`,
      Body:
        store_type === StoreEnum.memory
          ? file.buffer
          : createReadStream(file.path),
      ContentType: file.mimetype,
    });

    await this.client.send(command);
    return command.input.Key;
  }

  async uploadLargeFile({
    ACL = ObjectCannedACL.private,
    path = "General",
    file,
    store_type = StoreEnum.disk,
  }: {
    ACL?: ObjectCannedACL;
    path?: string;
    file: Express.Multer.File;
    store_type?: StoreEnum;
  }) {
    const command = new Upload({
      client: this.client,
      params: {
        Bucket: String(AWS_BUCKET_NAME),
        ACL,
        Key: `social_media_app/${path}/${randomUUID()}__${file.originalname}`,
        Body:
          store_type === StoreEnum.memory
            ? file.buffer
            : createReadStream(file.path),
        ContentType: file.mimetype,
      },
    });

    const result = await command.done();

    return result.Key;
  }

  async uploadFiles({
    ACL = ObjectCannedACL.private,
    path = "General",
    files,
    store_type = StoreEnum.disk,
    isLarge = false,
  }: {
    ACL?: ObjectCannedACL;
    path?: string;
    files: Express.Multer.File[];
    store_type?: StoreEnum;
    isLarge?: boolean;
  }) {
    let keys;
    if (isLarge) {
      keys = await Promise.all(
        files.map((file) => {
          return this.uploadLargeFile({ file, path, store_type, ACL });
        }),
      );
    } else {
      keys = await Promise.all(
        files.map((file) => {
          return this.uploadFile({ file, path, store_type, ACL });
        }),
      );
    }
    return keys;
  }
  async getFile(Key: string) {
    const command = new GetObjectCommand({
      Key,
      Bucket: String(AWS_BUCKET_NAME),
    });

    return await this.client.send(command);
  }

  async getFiles(folderName: string) {
    const command = new ListObjectsCommand({
      Prefix: `social_media_app/${folderName}`,
      Bucket: String(AWS_BUCKET_NAME),
    });
    return await this.client.send(command);
  }
  async deleteFile(Key: string) {
    const command = new DeleteObjectCommand({
      Key,
      Bucket: String(AWS_BUCKET_NAME),
    });
    return await this.client.send(command);
  }
  async deleteFiles(Keys: string[]) {
    const mappedKeys = Keys.map((k) => {
      return { Key: k };
    });
    const command = new DeleteObjectsCommand({
      Bucket: String(AWS_BUCKET_NAME),
      Delete: {
        Objects: mappedKeys,
      },
    });
    return await this.client.send(command);
  }

  async deleteFolder(folderName: string) {
    const { Contents } = await this.getFiles(folderName);
    const mappedData = Contents?.map((k) => {
      return k.Key;
    });
    return await this.deleteFiles(mappedData as string[]);
  }

  async createPreSignedUrl({
    path,
    ContentType,
    fileName,
  }: {
    path: string;
    ContentType: string;
    fileName: string;
  }) {
    const Key = `social_app/${path}/${randomUUID()}__${fileName}`;
    const command = new PutObjectCommand({
      Bucket: String(AWS_BUCKET_NAME),
      Key,
      ContentType,
    });
    const url = await getSignedUrl(this.client, command, {
      expiresIn: 60 * 10,
    });
    return { url, Key };
  }

  async getPreSignedUrl({
    Key,
    expiresIn = 60,
    download,
  }: {
    Key: string;
    expiresIn?: number;
    download?: string | undefined;
  }) {
    const command = new GetObjectCommand({
      Key,
      Bucket: String(AWS_BUCKET_NAME),
      ResponseContentDisposition: download
        ? `attachment; filename="${Key.split("/").pop()}"`
        : undefined,
    });
    const url = await getSignedUrl(this.client, command, { expiresIn });
    return url;
  }
}
