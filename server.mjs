import http from "node:http"

const applications = [{ id: 1, company: "Acme", role: "Junior backend dev", status: "applied" },];
let nextId = 2;

function isNonEmptyString(val) {
    return typeof val === "string" && val.trim() !== "";
}

const server = http.createServer((req, res) => {
    console.log(`${req.method} ${req.url}`);

    if (req.method === "GET" && req.url === "/health") {
        res.writeHead(200, { "Content-type": "application/json" });
        res.end(JSON.stringify({ ok: true }));
        return;
    }

    if (req.method === "GET" && req.url === "/applications") {
        res.writeHead(200, { "Content-type": "application/json" });
        res.end(JSON.stringify(applications));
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
                res.writeHead(400, { "Content-type": "application/json" });
                res.end(JSON.stringify({ error: "Invalid JSON" }));
                return;
            }

            if (typeof data !== "object" || data === null || Array.isArray(data)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Body must be a JSON object" }));
                return;
            }

            if (!isNonEmptyString(data.company) || !isNonEmptyString(data.role)) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: "Missing role/company" }));
                return;
            }

            const newApplication = {
                id: nextId++,
                company: data.company.trim(),
                role: data.role.trim(),
                status: "applied",
            };
            applications.push(newApplication);

            res.writeHead(201, { "Content-Type": "application/json" });
            res.end(JSON.stringify(newApplication));


        });

        return;
    }

    res.writeHead(404, { "Content-type": "application/json" });
    res.end(JSON.stringify({ error: "Not found" }));
    return;

});

server.listen(3000, () => console.log("listening on http://localhost:3000"));