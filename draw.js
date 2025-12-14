let cy = null;

function initCytoscape() {
    cy = cytoscape({
        container: document.getElementById("cy"),
        elements: [],
        style: [
            {
                selector: "node",
                style: {
                    "label": "data(label)",
                    "background-color": "#6b7280",
                    "color": "#fff",
                    "text-valign": "center",
                    "text-halign": "center",
                    "font-size": "14px"
                }
            },
            {
  selector: ".color0",
  style: { "background-color": "#ef4444" }
},
{
  selector: ".color1",
  style: { "background-color": "#3b82f6" }
},
            {
                selector: "edge",
                style: {
                    "label": "data(label)",
                    "width": 2,
                    "line-color": "#9ca3af",
                    "curve-style": "bezier"
                }
            },
            {
                selector: ".visited",
                style: {
                    "background-color": "#f59e0b"
                }
            },
            {
                selector: ".path",
                style: {
                    "background-color": "#22c55e",
                    "line-color": "#22c55e",
                    "width": 4
                }
            },
            {
                selector: ".mst",
                style: {
                    "line-color": "#2563eb",
                    "width": 4
                }
            }
        ],
        layout: { name: "cose" }
    });
}

function renderElements(elements) {
    if (!cy) initCytoscape();
    cy.elements().remove();
    cy.add(elements);
    cy.layout({ name: "cose" }).run();
}

/* ===== HIGHLIGHT FUNCTIONS ===== */

function resetColors() {
    cy.nodes().removeClass("visited path");
    cy.edges().removeClass("path mst");
}

function highlightTraversal(order) {
    resetColors();
    order.forEach((id, i) => {
        setTimeout(() => {
            cy.getElementById(id).addClass("visited");
        }, i * 500);
    });
}

function highlightPath(path) {
    resetColors();

    path.forEach(id => {
        cy.getElementById(id).addClass("path");
    });

    for (let i = 0; i < path.length - 1; i++) {
        cy.edges().filter(e =>
            e.data("source") === path[i] &&
            e.data("target") === path[i + 1]
        ).addClass("path");
    }
}

function highlightMST(mst) {
    resetColors();
    mst.forEach(([u, v]) => {
        cy.edges().filter(e =>
            (e.data("source") === u && e.data("target") === v) ||
            (e.data("source") === v && e.data("target") === u)
        ).addClass("mst");
    });
}
