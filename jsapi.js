async function postJSON(url, body) {
    const resp = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    return resp.json();
}

async function convertAndGetCytoscape(text) {
    return postJSON("/api/convert", { edge_text: text });
}

async function runAlgorithm(name, text, start, target) {
    return postJSON("/api/algorithm/" + name, {
        edge_text: text,
        start: start,
        target: target
    });
}
async function runAlgorithm(name, text, start, target, directed) {
    return postJSON("/api/algorithm/" + name, {
        edge_text: text,
        start: start,
        target: target,
        directed: directed
    });
}
