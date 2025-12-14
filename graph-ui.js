document.addEventListener("DOMContentLoaded", () => {
    initCytoscape();

    const edgeText = document.getElementById("edgeText");
    const startInput = document.getElementById("start");
    const targetInput = document.getElementById("target");
    const result = document.getElementById("result");

    /* ===== VẼ ĐỒ THỊ ===== */
    document.getElementById("btn-draw").onclick = async () => {
        try {
            const res = await fetch("/api/convert", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    edge_text: edgeText.value
                })
            });

            const data = await res.json();
            renderElements(data.cytoscape.elements);
            result.innerText = "✅ Đã vẽ đồ thị";
        } catch (e) {
            console.error(e);
            result.innerText = "❌ Lỗi khi vẽ đồ thị";
        }
    };

    /* ===== CHẠY THUẬT TOÁN ===== */
    document.querySelectorAll("button[data-algo]").forEach(btn => {
        btn.onclick = async () => {
            const algo = btn.dataset.algo;

            try {
                const res = await fetch(`/api/algorithm/${algo}`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        edge_text: edgeText.value,
                        start: startInput.value,
                        target: targetInput.value
                    })
                });

                const data = await res.json();
                result.innerText = JSON.stringify(data, null, 2);

                // ===== HIGHLIGHT =====
                if (algo === "bfs" || algo === "dfs") {
                    highlightTraversal(data.order);
                }

                if (algo === "dijkstra" && data.path) {
                    highlightPath(data.path);
                }

                if (algo === "prim" || algo === "kruskal") {
                    highlightMST(data.mst);
                }

            } catch (e) {
                console.error(e);
                result.innerText = "❌ Lỗi khi chạy thuật toán";
            }
        };
    });
});
document.addEventListener("DOMContentLoaded", () => {
    initCytoscape();

    const edgeText = document.getElementById("edgeText");
    const start = document.getElementById("start");
    const target = document.getElementById("target");
    const result = document.getElementById("result");

    const runAlgo = async (algo) => {
        const res = await fetch(`/api/algorithm/${algo}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                edge_text: edgeText.value,
                start: start.value,
                target: target.value
            })
        });
        const data = await res.json();
        result.innerText = JSON.stringify(data, null, 2);

        if (data.order) highlightTraversal(data.order);
        if (data.path) highlightPath(data.path);
        if (data.mst) highlightMST(data.mst.map(e => [e[0], e[1]]));
    };

    document.getElementById("btn-draw").onclick = async () => {
        const res = await fetch("/api/convert", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ edge_text: edgeText.value })
        });
        const data = await res.json();
        renderElements(data.cytoscape.elements);
        result.innerText = "✅ Đã vẽ đồ thị";
    };

    document.querySelectorAll("[data-algo]").forEach(btn => {
        btn.onclick = () => runAlgo(btn.dataset.algo);
    });
});
document.getElementById("btn-save").onclick = async () => {
    const res = await fetch("/api/save");
    const data = await res.json();
    localStorage.setItem("graph", JSON.stringify(data));
    result.innerText = "💾 Đã lưu đồ thị";
};

document.getElementById("btn-load").onclick = async () => {
    const data = JSON.parse(localStorage.getItem("graph"));
    if (!data) {
        result.innerText = "❌ Chưa có đồ thị đã lưu";
        return;
    }
    edgeText.value = data.edges.map(e => e.join(" ")).join("\n");

    const res = await fetch("/api/convert", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ edge_text: edgeText.value })
    });
    const json = await res.json();
    renderElements(json.cytoscape.elements);
    result.innerText = "📂 Đã tải đồ thị";
};
document.getElementById("btn-adjlist").onclick = async () => {
    const res = await fetch("/api/convert/adjlist", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ edge_text: edgeText.value })
    });
    const data = await res.json();
    result.innerText = JSON.stringify(data, null, 2);
};

document.getElementById("btn-matrix").onclick = async () => {
    const res = await fetch("/api/convert/matrix", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ edge_text: edgeText.value })
    });
    const data = await res.json();
    result.innerText = JSON.stringify(data, null, 2);
};
if (algo === "bipartite" && data.coloring) {
    resetColors();
    for (const [node, c] of Object.entries(data.coloring)) {
        cy.getElementById(node).addClass("color" + c);
    }
}
const directedBox = document.getElementById("directed");
document.getElementById("btn-edgelist").onclick = async () => {
    const res = await fetch("/api/convert/edgelist", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ edge_text: edgeText.value })
    });
    const data = await res.json();
    result.innerText = JSON.stringify(data, null, 2);
};
