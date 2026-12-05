import { PORT } from "./config/config.service";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import {
  AppError,
  globalErrorHandling,
} from "./common/utils/globalErrorHandling";
import connectDB from "./DB/connectionDB";
import RedisService from "./DB/connection.redis";
import { S3Service } from "./service/s3.service";
import { pipeline } from "node:stream/promises";
const app = express();
const port = PORT;
const limiter = rateLimit({
  windowMs: 60 * 5 * 1000,
  limit: 20,
  message: {
    success: false,
    message: "Too Many Requests",
  },
});
const bootstrap = async () => {
  app.use(express.json(), cors(), helmet(), limiter);

  await connectDB();
  await RedisService.connect();

  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({ message: "hello on my app" });
  });
  app.get(
    "/upload",
    async (req: Request, res: Response, next: NextFunction) => {
      const { folderName } = req.query as { folderName: string };
      const { Contents } = await new S3Service().getFiles(folderName);
      const data = Contents?.map((file) => {
        return { Key: file.Key };
      });
      res.status(200).json({ data });
    },
  );
  app.get(
    "/upload/pre-signed/*path",
    async (req: Request, res: Response, next: NextFunction) => {
      const { path } = req.params as { path: string[] };
      const Key = path.join("/");
      const { download } = req.query as { download: string };
      const url = await new S3Service().getPreSignedUrl({
        Key,
        download: download ? download : undefined,
      });

      res.status(200).json({ url });
    },
  );

  app.get(
    "/upload/*path",
    async (req: Request, res: Response, next: NextFunction) => {
      const { path } = req.params as { path: string[] };
      const Key = path.join("/");
      const { download } = req.query;

      const result = await new S3Service().getFile(Key);
      const stream = result.Body as NodeJS.ReadableStream;

      res.setHeader("Content-type", result.ContentType!);
      res.setHeader("cross-origin-resource-policy", "cross-origin");

      if (download && download == "true") {
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${path.pop()}"`,
        );
      }
      pipeline(stream, res);
    },
  );

  app.use("{/*demo}", (req: Request, res: Response, next: NextFunction) => {
    throw new AppError(
      `Url:${req.originalUrl} with method:${req.method} not found`,
      404,
    );
  });

  app.use(globalErrorHandling);

  app.listen(port, () => console.log(`Example app listening on port ${port}!`));
};

export default bootstrap;
