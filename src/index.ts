import "dotenv/config";
import { logger } from "./application/logging";
import { web } from "./application/web";
import { AppDataSource } from "./data-source";

AppDataSource.initialize()
    .then(() => {
        console.log("Data Source has been initialized!");
    })
    .catch((err) => {
        console.log("Error during Data Source initialization", err);
    });

const port: number =
    process.env.PORT != null ? parseInt(process.env.PORT) : 3000;

web.listen(port, () => {
    console.log(`Listening on http://localhost:${port}`);
    logger.info(`Listening on http://localhost:${port}`);
});
