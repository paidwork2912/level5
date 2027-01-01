import "dotenv/config";
import { setServers } from "node:dns";

const dnsServers = String(process.env.MONGODB_DNS_SERVERS || "8.8.8.8,8.8.4.4")
  .split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers.length) setServers(dnsServers);
