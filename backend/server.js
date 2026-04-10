import { createApp } from "./src/app.js";
import { config } from "./src/config/env.js";
import { logger } from "./src/config/logger.js";

const app = createApp(config);

app.listen(config.server.port, config.server.host, () => {
  logger.info(
    { host: config.server.host, port: config.server.port },
    "API server started",
  );
  logger.info({ emailMode: config.email.mode }, "Email mode active");
});
