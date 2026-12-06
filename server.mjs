import { error } from "node:console";
import http from "node:http"

const applications = [{ id: 1, company: "Acme", role: "Junior backend dev", status: "applied" },];
let nextId = 2;

function isNonEmptyString(val) {
    return typeof val === "string" && val.trim() !== "";
}

function sendJson(res, status, data) {
    res.writeHead(status, { "Content-type": "application/json" });
    res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);

    if (req.method === "GET" && req.url === "/health") {
        sendJson(res, 200, { ok: true });
        return;
    }

    if (req.method === "GET" && req.url === "/applications") {
        sendJson(res, 200, applications);
        return;
    }

    if (req.method === "POST" && req.url === "/applications") {
        let body = "";
        req.on("data", (chunk) => (body += chunk));

        req.on("end", () => {
            let data;

            try {
                data = JSON.parse(body);
            } catch {
                sendJson(res, 400, { error: "Invalid json" });
                return;
            }

            if (typeof data !== "object" || data === null || Array.isArray(data)) {
                sendJson(res, 400, { error: "Body must be a JSON object" });
                return;
            }

            if (!isNonEmptyString(data.company) || !isNonEmptyString(data.role)) {
                sendJson(res, 400, { error: "Missing role/company" });
                return;
            }

            const newApplication = {
                id: nextId++,
                company: data.company.trim(),
                role: data.role.trim(),
                status: "applied",
            };
            applications.push(newApplication);

            sendJson(res, 201, newApplication);

        });

        return;
    }

    sendJson(res, 404, { error: "Not found" });
    return;

});

server.listen(3000, () => console.log("listening on http://localhost:3000"));