from collections import deque, defaultdict
import heapq

def build_adj(edges, directed=False):
    g = defaultdict(list)
    nodes = set()
    for u, v, w in edges:
        g[u].append((v, w))
        nodes.add(u); nodes.add(v)
        if not directed:
            g[v].append((u, w))
    # ensure isolated nodes can exist (not provided here)
    return g

def bfs(edges, start, directed=False):
    g = build_adj(edges, directed=directed)
    visited = set()
    q = deque()
    order = []
    tree_edges = []
    if start is None:
        return {"order": [], "tree_edges": []}
    visited.add(start); q.append(start)
    while q:
        u = q.popleft()
        order.append(u)
        for v, _ in g.get(u, []):
            if v not in visited:
                visited.add(v)
                q.append(v)
                tree_edges.append((u, v))
    return {"order": order, "tree_edges": tree_edges}

def dfs(edges, start, directed=False):
    g = build_adj(edges, directed=directed)
    visited = set()
    order = []
    tree_edges = []
    def visit(u):
        visited.add(u)
        order.append(u)
        for v, _ in g.get(u, []):
            if v not in visited:
                tree_edges.append((u, v))
                visit(v)
    if start is None:
        return {"order": [], "tree_edges": []}
    visit(start)
    return {"order": order, "tree_edges": tree_edges}

def dijkstra(edges, start, target=None, directed=False):
    g = build_adj(edges, directed=directed)
    dist = {u: float("inf") for u in g}
    # nodes possibly missing as keys if isolated; add from edges
    for u,v,w in edges:
        if u not in dist: dist[u] = float("inf")
        if v not in dist: dist[v] = float("inf")
    if start is None:
        return {"distances": {}}
    dist[start] = 0
    parent = {start: None}
    pq = [(0, start)]
    while pq:
        d,u = heapq.heappop(pq)
        if d>dist[u]: continue
        for v,w in g.get(u,[]):
            if dist[u] + w < dist.get(v, float("inf")):
                dist[v] = dist[u] + w
                parent[v] = u
                heapq.heappush(pq, (dist[v], v))
    if target:
        path = []
        cur = target
        while cur is not None:
            path.append(cur)
            cur = parent.get(cur)
        path.reverse()
        return {"distances": dist, "path": path}
    return {"distances": dist}

def prim_mst(edges):
    # assume undirected
    g = build_adj(edges, directed=False)
    if not g:
        return {"mst": [], "total": 0}
    start = next(iter(g))
    visited = set([start])
    pq = []
    for v,w in g[start]:
        heapq.heappush(pq, (w, start, v))
    mst=[]; total=0
    while pq:
        w,u,v = heapq.heappop(pq)
        if v in visited: continue
        visited.add(v)
        mst.append((u,v,w))
        total += w
        for x,w2 in g[v]:
            if x not in visited:
                heapq.heappush(pq, (w2, v, x))
    return {"mst": mst, "total": total}

def kruskal_mst(edges):
    parent = {}
    rank = {}
    def find(x):
        parent.setdefault(x,x)
        if parent[x]!=x:
            parent[x]=find(parent[x])
        return parent[x]
    def union(x,y):
        rx,ry = find(x), find(y)
        if rx==ry: return False
        if rank.get(rx,0) < rank.get(ry,0):
            parent[rx]=ry
        else:
            parent[ry]=rx
            if rank.get(rx,0)==rank.get(ry,0):
                rank[rx]=rank.get(rx,0)+1
        return True
    nodes = set()
    for u,v,w in edges:
        nodes.add(u); nodes.add(v)
        parent.setdefault(u,u); parent.setdefault(v,v)
        rank.setdefault(u,0); rank.setdefault(v,0)
    mst=[]; total=0
    for u,v,w in sorted(edges, key=lambda x:x[2]):
        if union(u,v):
            mst.append((u,v,w)); total += w
    return {"mst": mst, "total": total}

def ford_fulkerson(edges, source, sink, directed=True):
    # Build capacity graph
    nodes = set()
    for u,v,w in edges:
        nodes.add(u); nodes.add(v)
    adj = defaultdict(dict)
    for u,v,w in edges:
        cap = float(w)
        adj[u][v] = adj[u].get(v, 0) + cap
        if not directed:
            adj[v][u] = adj[v].get(u, 0) + cap
    # Edmonds-Karp
    max_flow = 0
    parent = {}
    def bfs_level():
        visited = set()
        q = deque([source])
        visited.add(source)
        parent.clear()
        while q:
            u = q.popleft()
            for v in adj[u]:
                if v not in visited and adj[u][v] > 0:
                    visited.add(v); parent[v] = u
                    if v == sink:
                        return True
                    q.append(v)
        return False
    flows = []
    while bfs_level():
        # find bottleneck
        path_flow = float("inf")
        s = sink
        while s != source:
            p = parent[s]
            path_flow = min(path_flow, adj[p][s])
            s = p
        # apply
        s = sink
        path_nodes = []
        while s != source:
            p = parent[s]
            adj[p][s] -= path_flow
            adj.setdefault(s, {})
            adj[s][p] = adj[s].get(p, 0) + path_flow
            path_nodes.append((p,s))
            s = p
        path_nodes.reverse()
        max_flow += path_flow
        flows.append({"path": [x for pair in path_nodes for x in pair], "flow": path_flow, "pairs": path_nodes})
    return {"max_flow": max_flow, "flows": flows}

def is_bipartite(edges, directed=False):
    g = build_adj(edges, directed=directed)
    color = {}
    for s in g:
        if s in color: continue
        color[s]=0
        q=deque([s])
        while q:
            u=q.popleft()
            for v,_ in g.get(u,[]):
                if v not in color:
                    color[v] = 1 - color[u]
                    q.append(v)
                elif color[v] == color[u]:
                    return {"bipartite": False}
    return {"bipartite": True, "coloring": color}

def fleury_algorithm(edges):
    # naive placeholder: return node sequence order (not full correct Fleury)
    g = build_adj(edges, directed=False)
    path = list(g.keys())
    return {"path": path}

def hierholzer_algorithm(edges):
    g = build_adj(edges, directed=False)
    start = next(iter(g)) if g else None
    path = list(g.keys())
    return {"path": path}
def fleury_algorithm(edges):
    # Fleury chuẩn – đồ thị vô hướng
    g = defaultdict(list)
    for u, v, w in edges:
        g[u].append(v)
        g[v].append(u)

    def is_bridge(u, v):
        # đếm số đỉnh reachable trước khi xóa
        visited = set()
        def dfs(x):
            visited.add(x)
            for y in g[x]:
                if y not in visited:
                    dfs(y)

        dfs(u)
        cnt1 = len(visited)

        # remove edge
        g[u].remove(v)
        g[v].remove(u)

        visited.clear()
        dfs(u)
        cnt2 = len(visited)

        # add back
        g[u].append(v)
        g[v].append(u)

        return cnt2 < cnt1

    start = next(iter(g))
    path = [start]
    u = start

    while g[u]:
        for v in list(g[u]):
            if len(g[u]) == 1 or not is_bridge(u, v):
                g[u].remove(v)
                g[v].remove(u)
                path.append(v)
                u = v
                break

    return {"path": path}


def hierholzer_algorithm(edges):
    g = defaultdict(list)
    for u, v, w in edges:
        g[u].append(v)
        g[v].append(u)

    start = next(iter(g))
    stack = [start]
    circuit = []

    while stack:
        u = stack[-1]
        if g[u]:
            v = g[u].pop()
            g[v].remove(u)
            stack.append(v)
        else:
            circuit.append(stack.pop())

    circuit.reverse()
    return {"path": circuit}
