import express from "express";
import { fileURLToPath } from "node:url";
import { createContactApp } from "./contact.js";

const app = express();
app.disable("x-powered-by");
app.use("/api/contact", createContactApp());
app.use(express.static(process.env.PORTFOLIO_DIST || fileURLToPath(new URL("../dist/", import.meta.url))));
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "127.0.0.1";
app.listen(port, host, () => console.log(`Portfolio listening on ${host}:${port}`));
