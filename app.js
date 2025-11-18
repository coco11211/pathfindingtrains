// =================================
// Transport Pathfinding Studio
// Professional Network Visualization
// =================================

class TransportNetwork {
    constructor() {
        this.nodes = new Map();
        this.edges = [];
        this.nextNodeId = 1;
        this.nextEdgeId = 1;
    }

    addNode(x, y, name = null, type = 'train') {
        const id = this.nextNodeId++;
        const node = {
            id,
            x,
            y,
            name: name || `Node ${id}`,
            type,
            isStart: false,
            isEnd: false
        };
        this.nodes.set(id, node);
        return node;
    }

    removeNode(nodeId) {
        this.nodes.delete(nodeId);
        this.edges = this.edges.filter(e => e.from !== nodeId && e.to !== nodeId);
    }

    addEdge(fromId, toId, weight = null, capacity = 100, bidirectional = true, type = 'train') {
        const from = this.nodes.get(fromId);
        const to = this.nodes.get(toId);

        if (!from || !to) return null;

        // Calculate default weight based on distance if not provided
        if (weight === null) {
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            weight = Math.round(Math.sqrt(dx * dx + dy * dy));
        }

        const id = this.nextEdgeId++;
        const edge = {
            id,
            from: fromId,
            to: toId,
            weight: weight,
            capacity: capacity,
            currentLoad: 0,
            bidirectional,
            type
        };

        this.edges.push(edge);
        return edge;
    }

    removeEdge(edgeId) {
        this.edges = this.edges.filter(e => e.id !== edgeId);
    }

    getEdge(fromId, toId) {
        return this.edges.find(e =>
            (e.from === fromId && e.to === toId) ||
            (e.bidirectional && e.from === toId && e.to === fromId)
        );
    }

    getNeighbors(nodeId) {
        const neighbors = [];
        for (const edge of this.edges) {
            if (edge.from === nodeId) {
                neighbors.push({ node: this.nodes.get(edge.to), edge });
            } else if (edge.bidirectional && edge.to === nodeId) {
                neighbors.push({ node: this.nodes.get(edge.from), edge });
            }
        }
        return neighbors;
    }

    clear() {
        this.nodes.clear();
        this.edges = [];
        this.nextNodeId = 1;
        this.nextEdgeId = 1;
    }

    export() {
        return {
            nodes: Array.from(this.nodes.values()),
            edges: this.edges,
            nextNodeId: this.nextNodeId,
            nextEdgeId: this.nextEdgeId
        };
    }

    import(data) {
        this.clear();
        data.nodes.forEach(node => {
            this.nodes.set(node.id, node);
        });
        this.edges = data.edges;
        this.nextNodeId = data.nextNodeId || this.nodes.size + 1;
        this.nextEdgeId = data.nextEdgeId || this.edges.length + 1;
    }
}

class PriorityQueue {
    constructor() {
        this.values = [];
    }

    enqueue(val, priority) {
        this.values.push({ val, priority });
        this.sort();
    }

    dequeue() {
        return this.values.shift();
    }

    sort() {
        this.values.sort((a, b) => a.priority - b.priority);
    }

    isEmpty() {
        return this.values.length === 0;
    }
}

class PathfindingAlgorithm {
    constructor(network) {
        this.network = network;
        this.visited = new Set();
        this.distances = new Map();
        this.previous = new Map();
        this.exploring = new Set();
        this.steps = [];
    }

    heuristic(nodeA, nodeB) {
        // Euclidean distance for A* heuristic
        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    async findPath(startId, endId, algorithm = 'dijkstra', onStep = null, considerCapacity = true) {
        this.visited.clear();
        this.distances.clear();
        this.previous.clear();
        this.exploring.clear();
        this.steps = [];

        const startNode = this.network.nodes.get(startId);
        const endNode = this.network.nodes.get(endId);

        if (!startNode || !endNode) return null;

        const pq = new PriorityQueue();

        // Initialize distances
        for (const [nodeId] of this.network.nodes) {
            this.distances.set(nodeId, Infinity);
        }
        this.distances.set(startId, 0);

        pq.enqueue(startId, 0);

        while (!pq.isEmpty()) {
            const { val: currentId } = pq.dequeue();

            if (this.visited.has(currentId)) continue;

            this.visited.add(currentId);
            this.exploring.delete(currentId);

            // Record step for visualization
            if (onStep) {
                this.steps.push({
                    type: 'visit',
                    nodeId: currentId,
                    distance: this.distances.get(currentId)
                });
                await onStep({
                    type: 'visit',
                    nodeId: currentId,
                    visited: new Set(this.visited),
                    exploring: new Set(this.exploring),
                    distances: new Map(this.distances)
                });
            }

            // Found the target
            if (currentId === endId) {
                break;
            }

            const currentNode = this.network.nodes.get(currentId);
            const neighbors = this.network.getNeighbors(currentId);

            for (const { node: neighbor, edge } of neighbors) {
                if (this.visited.has(neighbor.id)) continue;

                // Check capacity constraints
                if (considerCapacity && edge.currentLoad >= edge.capacity) {
                    continue; // Skip overcapacity edges
                }

                const distance = this.distances.get(currentId) + edge.weight;

                if (distance < this.distances.get(neighbor.id)) {
                    this.distances.set(neighbor.id, distance);
                    this.previous.set(neighbor.id, currentId);

                    let priority = distance;

                    // Add heuristic for A*
                    if (algorithm === 'astar') {
                        priority += this.heuristic(neighbor, endNode);
                    }

                    // Add capacity penalty
                    if (considerCapacity) {
                        const capacityRatio = edge.currentLoad / edge.capacity;
                        priority += capacityRatio * edge.weight * 0.5;
                    }

                    pq.enqueue(neighbor.id, priority);
                    this.exploring.add(neighbor.id);
                }
            }
        }

        // Reconstruct path
        const path = [];
        let current = endId;
        while (current !== undefined) {
            path.unshift(current);
            current = this.previous.get(current);
        }

        if (path[0] !== startId) {
            return null; // No path found
        }

        return {
            path,
            distance: this.distances.get(endId),
            nodesExplored: this.visited.size,
            steps: this.steps
        };
    }
}

class CanvasRenderer {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.offsetX = 0;
        this.offsetY = 0;
        this.scale = 1;
        this.hoveredNode = null;
        this.hoveredEdge = null;
        this.selectedNode = null;
        this.selectedEdge = null;
        this.animationState = {
            visited: new Set(),
            exploring: new Set(),
            path: [],
            distances: new Map()
        };

        this.colors = {
            train: '#6c5ce7',
            bus: '#fd79a8',
            road: '#a29bfe',
            start: '#00ff88',
            end: '#ff4757',
            exploring: '#ffd93d',
            visited: '#2d2d4a',
            path: '#00d2ff',
            node: '#e8e8f0',
            edge: '#3d3d5a',
            text: '#e8e8f0',
            textSecondary: '#a8a8c0'
        };

        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    resizeCanvas() {
        const rect = this.canvas.getBoundingClientRect();
        this.canvas.width = rect.width * window.devicePixelRatio;
        this.canvas.height = rect.height * window.devicePixelRatio;
        this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
        this.width = rect.width;
        this.height = rect.height;
    }

    clear() {
        this.ctx.fillStyle = '#0f0f1e';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    worldToScreen(x, y) {
        return {
            x: (x + this.offsetX) * this.scale,
            y: (y + this.offsetY) * this.scale
        };
    }

    screenToWorld(x, y) {
        return {
            x: x / this.scale - this.offsetX,
            y: y / this.scale - this.offsetY
        };
    }

    drawGrid() {
        const gridSize = 50;
        const startX = Math.floor(-this.offsetX / gridSize) * gridSize;
        const startY = Math.floor(-this.offsetY / gridSize) * gridSize;
        const endX = startX + this.width / this.scale + gridSize;
        const endY = startY + this.height / this.scale + gridSize;

        this.ctx.strokeStyle = '#1a1a2e';
        this.ctx.lineWidth = 1;

        for (let x = startX; x < endX; x += gridSize) {
            const screenPos = this.worldToScreen(x, 0);
            this.ctx.beginPath();
            this.ctx.moveTo(screenPos.x, 0);
            this.ctx.lineTo(screenPos.x, this.height);
            this.ctx.stroke();
        }

        for (let y = startY; y < endY; y += gridSize) {
            const screenPos = this.worldToScreen(0, y);
            this.ctx.beginPath();
            this.ctx.moveTo(0, screenPos.y);
            this.ctx.lineTo(this.width, screenPos.y);
            this.ctx.stroke();
        }
    }

    drawEdge(edge, network, showWeights, showCapacity) {
        const fromNode = network.nodes.get(edge.from);
        const toNode = network.nodes.get(edge.to);

        if (!fromNode || !toNode) return;

        const from = this.worldToScreen(fromNode.x, fromNode.y);
        const to = this.worldToScreen(toNode.x, toNode.y);

        const isInPath = this.animationState.path.includes(edge.id);
        const isHovered = this.hoveredEdge === edge.id;
        const isSelected = this.selectedEdge === edge.id;

        // Draw edge line
        this.ctx.beginPath();
        this.ctx.moveTo(from.x, from.y);
        this.ctx.lineTo(to.x, to.y);

        if (isInPath) {
            this.ctx.strokeStyle = this.colors.path;
            this.ctx.lineWidth = 4;
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = this.colors.path;
        } else if (isSelected) {
            this.ctx.strokeStyle = this.colors.path;
            this.ctx.lineWidth = 3;
        } else if (isHovered) {
            this.ctx.strokeStyle = this.colors.exploring;
            this.ctx.lineWidth = 3;
        } else {
            this.ctx.strokeStyle = this.colors[edge.type] || this.colors.edge;
            this.ctx.lineWidth = 2;
        }

        this.ctx.stroke();
        this.ctx.shadowBlur = 0;

        // Draw arrow for directed edges
        if (!edge.bidirectional || isSelected || isHovered) {
            const angle = Math.atan2(to.y - from.y, to.x - from.x);
            const arrowSize = 10;
            const distance = Math.sqrt((to.x - from.x) ** 2 + (to.y - from.y) ** 2);
            const arrowPos = {
                x: from.x + (to.x - from.x) * (distance - 20) / distance,
                y: from.y + (to.y - from.y) * (distance - 20) / distance
            };

            this.ctx.beginPath();
            this.ctx.moveTo(arrowPos.x, arrowPos.y);
            this.ctx.lineTo(
                arrowPos.x - arrowSize * Math.cos(angle - Math.PI / 6),
                arrowPos.y - arrowSize * Math.sin(angle - Math.PI / 6)
            );
            this.ctx.lineTo(
                arrowPos.x - arrowSize * Math.cos(angle + Math.PI / 6),
                arrowPos.y - arrowSize * Math.sin(angle + Math.PI / 6)
            );
            this.ctx.closePath();
            this.ctx.fillStyle = this.ctx.strokeStyle;
            this.ctx.fill();
        }

        // Draw weight label
        const midX = (from.x + to.x) / 2;
        const midY = (from.y + to.y) / 2;

        if (showWeights || showCapacity) {
            this.ctx.font = '12px -apple-system, system-ui, sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';

            let label = '';
            if (showWeights) label += edge.weight;
            if (showWeights && showCapacity) label += ' | ';
            if (showCapacity) label += `${edge.currentLoad}/${edge.capacity}`;

            // Background for text
            const metrics = this.ctx.measureText(label);
            const padding = 4;
            this.ctx.fillStyle = '#1e1e30';
            this.ctx.fillRect(
                midX - metrics.width / 2 - padding,
                midY - 8,
                metrics.width + padding * 2,
                16
            );

            // Text
            this.ctx.fillStyle = this.colors.text;
            this.ctx.fillText(label, midX, midY);
        }

        // Draw capacity bar
        if (showCapacity && edge.capacity > 0) {
            const barWidth = 40;
            const barHeight = 6;
            const barX = midX - barWidth / 2;
            const barY = midY + 12;

            // Background
            this.ctx.fillStyle = '#2d2d4a';
            this.ctx.fillRect(barX, barY, barWidth, barHeight);

            // Fill based on capacity
            const fillRatio = edge.currentLoad / edge.capacity;
            let fillColor;
            if (fillRatio < 0.5) fillColor = this.colors.start;
            else if (fillRatio < 0.8) fillColor = this.colors.exploring;
            else fillColor = this.colors.end;

            this.ctx.fillStyle = fillColor;
            this.ctx.fillRect(barX, barY, barWidth * fillRatio, barHeight);

            // Border
            this.ctx.strokeStyle = '#383854';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(barX, barY, barWidth, barHeight);
        }
    }

    drawNode(node, network) {
        const pos = this.worldToScreen(node.x, node.y);
        const radius = 12;

        const isVisited = this.animationState.visited.has(node.id);
        const isExploring = this.animationState.exploring.has(node.id);
        const isHovered = this.hoveredNode === node.id;
        const isSelected = this.selectedNode === node.id;

        // Draw node circle with glow effect
        if (node.isStart || node.isEnd || isSelected) {
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = node.isStart ? this.colors.start :
                                   node.isEnd ? this.colors.end :
                                   this.colors.path;
        }

        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);

        if (node.isStart) {
            this.ctx.fillStyle = this.colors.start;
        } else if (node.isEnd) {
            this.ctx.fillStyle = this.colors.end;
        } else if (isExploring) {
            this.ctx.fillStyle = this.colors.exploring;
        } else if (isVisited) {
            this.ctx.fillStyle = this.colors.visited;
        } else {
            this.ctx.fillStyle = this.colors[node.type] || this.colors.node;
        }

        this.ctx.fill();

        // Border
        this.ctx.strokeStyle = isSelected || isHovered ? '#fff' : '#2d2d4a';
        this.ctx.lineWidth = isSelected ? 3 : 2;
        this.ctx.stroke();
        this.ctx.shadowBlur = 0;

        // Draw node label
        this.ctx.font = 'bold 11px -apple-system, system-ui, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = '#fff';
        this.ctx.fillText(node.name, pos.x, pos.y);

        // Draw distance label if available
        if (this.animationState.distances.has(node.id)) {
            const distance = this.animationState.distances.get(node.id);
            if (distance !== Infinity) {
                this.ctx.font = '10px monospace';
                this.ctx.fillStyle = this.colors.textSecondary;
                this.ctx.fillText(Math.round(distance), pos.x, pos.y + radius + 10);
            }
        }
    }

    render(network, options = {}) {
        const {
            showWeights = true,
            showCapacity = true
        } = options;

        this.clear();
        this.drawGrid();

        // Draw edges first
        for (const edge of network.edges) {
            this.drawEdge(edge, network, showWeights, showCapacity);
        }

        // Draw nodes on top
        for (const [, node] of network.nodes) {
            this.drawNode(node, network);
        }
    }

    hitTestNode(x, y, network) {
        const worldPos = this.screenToWorld(x, y);
        const radius = 12;

        for (const [, node] of network.nodes) {
            const dx = worldPos.x - node.x;
            const dy = worldPos.y - node.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance <= radius) {
                return node;
            }
        }

        return null;
    }

    hitTestEdge(x, y, network) {
        const worldPos = this.screenToWorld(x, y);
        const threshold = 5;

        for (const edge of network.edges) {
            const fromNode = network.nodes.get(edge.from);
            const toNode = network.nodes.get(edge.to);

            if (!fromNode || !toNode) continue;

            // Point-to-line distance
            const lineLength = Math.sqrt(
                (toNode.x - fromNode.x) ** 2 + (toNode.y - fromNode.y) ** 2
            );

            const distance = Math.abs(
                (toNode.y - fromNode.y) * worldPos.x -
                (toNode.x - fromNode.x) * worldPos.y +
                toNode.x * fromNode.y -
                toNode.y * fromNode.x
            ) / lineLength;

            // Check if point is within line segment bounds
            const dotProduct =
                ((worldPos.x - fromNode.x) * (toNode.x - fromNode.x) +
                 (worldPos.y - fromNode.y) * (toNode.y - fromNode.y)) / (lineLength * lineLength);

            if (distance <= threshold && dotProduct >= 0 && dotProduct <= 1) {
                return edge;
            }
        }

        return null;
    }

    setAnimationState(state) {
        this.animationState = {
            visited: state.visited || new Set(),
            exploring: state.exploring || new Set(),
            path: state.path || [],
            distances: state.distances || new Map()
        };
    }

    zoom(delta, centerX, centerY) {
        const oldScale = this.scale;
        this.scale = Math.max(0.1, Math.min(3, this.scale + delta));

        if (centerX !== undefined && centerY !== undefined) {
            const worldPos = this.screenToWorld(centerX, centerY);
            this.offsetX = centerX / this.scale - worldPos.x;
            this.offsetY = centerY / this.scale - worldPos.y;
        }
    }

    pan(dx, dy) {
        this.offsetX += dx / this.scale;
        this.offsetY += dy / this.scale;
    }

    resetView(network) {
        if (network.nodes.size === 0) {
            this.offsetX = 0;
            this.offsetY = 0;
            this.scale = 1;
            return;
        }

        // Calculate bounds
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;

        for (const [, node] of network.nodes) {
            minX = Math.min(minX, node.x);
            minY = Math.min(minY, node.y);
            maxX = Math.max(maxX, node.x);
            maxY = Math.max(maxY, node.y);
        }

        const padding = 50;
        const width = maxX - minX + padding * 2;
        const height = maxY - minY + padding * 2;

        const scaleX = this.width / width;
        const scaleY = this.height / height;
        this.scale = Math.min(scaleX, scaleY, 1);

        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;

        this.offsetX = this.width / (2 * this.scale) - centerX;
        this.offsetY = this.height / (2 * this.scale) - centerY;
    }
}

class Application {
    constructor() {
        this.network = new TransportNetwork();
        this.canvas = document.getElementById('networkCanvas');
        this.renderer = new CanvasRenderer(this.canvas);
        this.mode = 'select';
        this.transportType = 'train';
        this.algorithm = 'dijkstra';
        this.visualizationSpeed = 50;
        this.showWeights = true;
        this.showCapacity = true;
        this.animateSearch = true;
        this.isAnimating = false;

        this.tempEdgeFrom = null;
        this.isDragging = false;
        this.isPanning = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;

        this.setupEventListeners();
        this.render();
    }

    setupEventListeners() {
        // Mode buttons
        document.querySelectorAll('.mode-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.mode = btn.dataset.mode;
                this.tempEdgeFrom = null;
            });
        });

        // Transport type buttons
        document.querySelectorAll('.transport-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.transport-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.transportType = btn.dataset.type;
            });
        });

        // Algorithm radio buttons
        document.querySelectorAll('input[name="algorithm"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.algorithm = e.target.value;
            });
        });

        // Pathfinding buttons
        document.getElementById('setStartBtn').addEventListener('click', () => {
            this.mode = 'set-start';
            document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        });

        document.getElementById('setEndBtn').addEventListener('click', () => {
            this.mode = 'set-end';
            document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        });

        document.getElementById('findPathBtn').addEventListener('click', () => {
            this.findPath();
        });

        document.getElementById('clearPathBtn').addEventListener('click', () => {
            this.clearPath();
        });

        // Visualization controls
        const speedSlider = document.getElementById('speedSlider');
        const speedValue = document.querySelector('.speed-value');
        speedSlider.addEventListener('input', (e) => {
            this.visualizationSpeed = parseInt(e.target.value);
            speedValue.textContent = `${this.visualizationSpeed} ms`;
        });

        document.getElementById('showWeights').addEventListener('change', (e) => {
            this.showWeights = e.target.checked;
            this.render();
        });

        document.getElementById('showCapacity').addEventListener('change', (e) => {
            this.showCapacity = e.target.checked;
            this.render();
        });

        document.getElementById('animateSearch').addEventListener('change', (e) => {
            this.animateSearch = e.target.checked;
        });

        // Network controls
        document.getElementById('clearNetworkBtn').addEventListener('click', () => {
            if (confirm('Clear entire network?')) {
                this.network.clear();
                this.clearPath();
                this.renderer.selectedNode = null;
                this.renderer.selectedEdge = null;
                this.updateUI();
                this.render();
            }
        });

        document.getElementById('presetSelector').addEventListener('change', (e) => {
            if (e.target.value) {
                this.loadPreset(e.target.value);
                e.target.value = '';
            }
        });

        document.getElementById('exportBtn').addEventListener('click', () => {
            this.exportNetwork();
        });

        document.getElementById('importBtn').addEventListener('click', () => {
            document.getElementById('importModal').classList.add('active');
        });

        // Zoom controls
        document.getElementById('zoomInBtn').addEventListener('click', () => {
            this.renderer.zoom(0.1, this.renderer.width / 2, this.renderer.height / 2);
            this.render();
        });

        document.getElementById('zoomOutBtn').addEventListener('click', () => {
            this.renderer.zoom(-0.1, this.renderer.width / 2, this.renderer.height / 2);
            this.render();
        });

        document.getElementById('zoomResetBtn').addEventListener('click', () => {
            this.renderer.resetView(this.network);
            this.render();
        });

        // Canvas events
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

        // Property inputs
        const nodeNameInput = document.getElementById('nodeNameInput');
        if (nodeNameInput) {
            nodeNameInput.addEventListener('change', (e) => {
                if (this.renderer.selectedNode) {
                    const node = this.network.nodes.get(this.renderer.selectedNode);
                    if (node) {
                        node.name = e.target.value;
                        this.render();
                    }
                }
            });
        }

        const edgeWeightInput = document.getElementById('edgeWeightInput');
        if (edgeWeightInput) {
            edgeWeightInput.addEventListener('change', (e) => {
                if (this.renderer.selectedEdge) {
                    const edge = this.network.edges.find(e => e.id === this.renderer.selectedEdge);
                    if (edge) {
                        edge.weight = Math.max(1, parseInt(e.target.value) || 1);
                        this.render();
                    }
                }
            });
        }

        const edgeCapacityInput = document.getElementById('edgeCapacityInput');
        if (edgeCapacityInput) {
            edgeCapacityInput.addEventListener('change', (e) => {
                if (this.renderer.selectedEdge) {
                    const edge = this.network.edges.find(e => e.id === this.renderer.selectedEdge);
                    if (edge) {
                        edge.capacity = Math.max(1, parseInt(e.target.value) || 1);
                        this.render();
                    }
                }
            });
        }

        const edgeLoadInput = document.getElementById('edgeLoadInput');
        if (edgeLoadInput) {
            edgeLoadInput.addEventListener('change', (e) => {
                if (this.renderer.selectedEdge) {
                    const edge = this.network.edges.find(e => e.id === this.renderer.selectedEdge);
                    if (edge) {
                        edge.currentLoad = Math.max(0, parseInt(e.target.value) || 0);
                        this.render();
                    }
                }
            });
        }

        const edgeBidirectional = document.getElementById('edgeBidirectional');
        if (edgeBidirectional) {
            edgeBidirectional.addEventListener('change', (e) => {
                if (this.renderer.selectedEdge) {
                    const edge = this.network.edges.find(e => e.id === this.renderer.selectedEdge);
                    if (edge) {
                        edge.bidirectional = e.target.checked;
                        this.render();
                    }
                }
            });
        }

        // Modal controls
        document.getElementById('helpBtn').addEventListener('click', () => {
            document.getElementById('helpModal').classList.add('active');
        });

        document.getElementById('closeHelpModal').addEventListener('click', () => {
            document.getElementById('helpModal').classList.remove('active');
        });

        document.getElementById('closeImportModal').addEventListener('click', () => {
            document.getElementById('importModal').classList.remove('active');
        });

        document.getElementById('cancelImportBtn').addEventListener('click', () => {
            document.getElementById('importModal').classList.remove('active');
        });

        document.getElementById('confirmImportBtn').addEventListener('click', () => {
            this.importNetwork();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            switch(e.key.toLowerCase()) {
                case 's':
                    document.querySelector('[data-mode="select"]').click();
                    break;
                case 'n':
                    document.querySelector('[data-mode="add-node"]').click();
                    break;
                case 'e':
                    document.querySelector('[data-mode="add-edge"]').click();
                    break;
                case 'd':
                    document.querySelector('[data-mode="delete"]').click();
                    break;
                case ' ':
                    e.preventDefault();
                    this.findPath();
                    break;
                case 'escape':
                    this.renderer.selectedNode = null;
                    this.renderer.selectedEdge = null;
                    this.updateUI();
                    this.render();
                    break;
                case 'delete':
                    this.deleteSelected();
                    break;
            }
        });
    }

    handleMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
            // Middle mouse or Shift+Left mouse for panning
            this.isPanning = true;
            this.lastMouseX = x;
            this.lastMouseY = y;
            this.canvas.style.cursor = 'grabbing';
            return;
        }

        const node = this.renderer.hitTestNode(x, y, this.network);

        if (this.mode === 'select') {
            if (node) {
                this.renderer.selectedNode = node.id;
                this.renderer.selectedEdge = null;
                this.isDragging = true;
            } else {
                const edge = this.renderer.hitTestEdge(x, y, this.network);
                if (edge) {
                    this.renderer.selectedEdge = edge.id;
                    this.renderer.selectedNode = null;
                } else {
                    this.renderer.selectedNode = null;
                    this.renderer.selectedEdge = null;
                }
            }
            this.updateUI();
            this.render();
        } else if (this.mode === 'add-node') {
            const worldPos = this.renderer.screenToWorld(x, y);
            this.network.addNode(worldPos.x, worldPos.y, null, this.transportType);
            this.updateUI();
            this.render();
        } else if (this.mode === 'add-edge') {
            if (node) {
                if (this.tempEdgeFrom === null) {
                    this.tempEdgeFrom = node.id;
                } else {
                    if (this.tempEdgeFrom !== node.id) {
                        this.network.addEdge(this.tempEdgeFrom, node.id, null, 100, true, this.transportType);
                        this.updateUI();
                        this.render();
                    }
                    this.tempEdgeFrom = null;
                }
            }
        } else if (this.mode === 'delete') {
            if (node) {
                this.network.removeNode(node.id);
                this.updateUI();
                this.render();
            } else {
                const edge = this.renderer.hitTestEdge(x, y, this.network);
                if (edge) {
                    this.network.removeEdge(edge.id);
                    this.updateUI();
                    this.render();
                }
            }
        } else if (this.mode === 'set-start') {
            if (node) {
                // Clear previous start
                for (const [, n] of this.network.nodes) {
                    n.isStart = false;
                }
                node.isStart = true;
                this.mode = 'select';
                document.querySelector('[data-mode="select"]').classList.add('active');
                this.updateUI();
                this.render();
            }
        } else if (this.mode === 'set-end') {
            if (node) {
                // Clear previous end
                for (const [, n] of this.network.nodes) {
                    n.isEnd = false;
                }
                node.isEnd = true;
                this.mode = 'select';
                document.querySelector('[data-mode="select"]').classList.add('active');
                this.updateUI();
                this.render();
            }
        }

        this.lastMouseX = x;
        this.lastMouseY = y;
    }

    handleMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (this.isPanning) {
            const dx = x - this.lastMouseX;
            const dy = y - this.lastMouseY;
            this.renderer.pan(dx, dy);
            this.lastMouseX = x;
            this.lastMouseY = y;
            this.render();
            return;
        }

        if (this.isDragging && this.renderer.selectedNode) {
            const node = this.network.nodes.get(this.renderer.selectedNode);
            if (node) {
                const worldPos = this.renderer.screenToWorld(x, y);
                node.x = worldPos.x;
                node.y = worldPos.y;
                this.updateUI();
                this.render();
            }
        } else {
            // Update hover state
            const node = this.renderer.hitTestNode(x, y, this.network);
            const edge = node ? null : this.renderer.hitTestEdge(x, y, this.network);

            this.renderer.hoveredNode = node ? node.id : null;
            this.renderer.hoveredEdge = edge ? edge.id : null;

            if (node || edge) {
                this.canvas.style.cursor = 'pointer';
            } else if (this.mode === 'add-node') {
                this.canvas.style.cursor = 'crosshair';
            } else {
                this.canvas.style.cursor = 'default';
            }

            this.render();
        }

        this.lastMouseX = x;
        this.lastMouseY = y;
    }

    handleMouseUp(e) {
        this.isDragging = false;
        this.isPanning = false;
        this.canvas.style.cursor = 'default';
    }

    handleWheel(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const delta = e.deltaY > 0 ? -0.1 : 0.1;
        this.renderer.zoom(delta, x, y);
        this.render();
    }

    deleteSelected() {
        if (this.renderer.selectedNode) {
            this.network.removeNode(this.renderer.selectedNode);
            this.renderer.selectedNode = null;
            this.updateUI();
            this.render();
        } else if (this.renderer.selectedEdge) {
            this.network.removeEdge(this.renderer.selectedEdge);
            this.renderer.selectedEdge = null;
            this.updateUI();
            this.render();
        }
    }

    async findPath() {
        if (this.isAnimating) return;

        let startNode = null;
        let endNode = null;

        for (const [, node] of this.network.nodes) {
            if (node.isStart) startNode = node;
            if (node.isEnd) endNode = node;
        }

        if (!startNode || !endNode) {
            alert('Please set start and end nodes first!');
            return;
        }

        this.clearPath();
        this.isAnimating = true;

        const pathfinder = new PathfindingAlgorithm(this.network);

        const onStep = async (stepData) => {
            if (this.animateSearch) {
                this.renderer.setAnimationState({
                    visited: stepData.visited,
                    exploring: stepData.exploring,
                    distances: stepData.distances,
                    path: []
                });
                this.render();
                await new Promise(resolve => setTimeout(resolve, this.visualizationSpeed));
            }
        };

        try {
            const result = await pathfinder.findPath(
                startNode.id,
                endNode.id,
                this.algorithm,
                this.animateSearch ? onStep : null,
                true // consider capacity
            );

            if (result) {
                // Highlight final path
                const pathEdges = [];
                for (let i = 0; i < result.path.length - 1; i++) {
                    const edge = this.network.getEdge(result.path[i], result.path[i + 1]);
                    if (edge) pathEdges.push(edge.id);
                }

                this.renderer.setAnimationState({
                    visited: pathfinder.visited,
                    exploring: new Set(),
                    path: pathEdges,
                    distances: pathfinder.distances
                });

                this.showResults({
                    algorithm: this.algorithm,
                    path: result.path,
                    distance: result.distance,
                    nodesExplored: result.nodesExplored
                });
            } else {
                alert('No path found!');
            }
        } catch (error) {
            console.error('Pathfinding error:', error);
            alert('Error finding path!');
        } finally {
            this.isAnimating = false;
            this.render();
        }
    }

    clearPath() {
        this.renderer.setAnimationState({
            visited: new Set(),
            exploring: new Set(),
            path: [],
            distances: new Map()
        });
        document.getElementById('algorithmResultsPanel').style.display = 'none';
        this.render();
    }

    showResults(result) {
        const panel = document.getElementById('algorithmResultsPanel');
        const content = document.getElementById('resultsContent');

        const algorithmName = result.algorithm === 'dijkstra' ? "Dijkstra's Algorithm" :
                             result.algorithm === 'astar' ? 'A* Algorithm' : 'Both Algorithms';

        const pathNodes = result.path.map(id => {
            const node = this.network.nodes.get(id);
            return node ? node.name : id;
        }).join(' → ');

        content.innerHTML = `
            <div class="result-card">
                <div class="result-title">${algorithmName}</div>
                <div class="result-stat">
                    <span>Path Length:</span>
                    <span class="result-stat-value">${Math.round(result.distance)}</span>
                </div>
                <div class="result-stat">
                    <span>Nodes Explored:</span>
                    <span class="result-stat-value">${result.nodesExplored}</span>
                </div>
                <div class="result-stat">
                    <span>Nodes in Path:</span>
                    <span class="result-stat-value">${result.path.length}</span>
                </div>
            </div>
            <div style="margin-top: 12px; font-size: 11px; color: var(--text-tertiary);">
                <strong>Path:</strong><br>
                ${pathNodes}
            </div>
        `;

        panel.style.display = 'block';

        // Update statistics
        document.getElementById('statExplored').textContent = result.nodesExplored;
        document.getElementById('statPathLength').textContent = Math.round(result.distance);
    }

    updateUI() {
        // Update statistics
        document.getElementById('statNodes').textContent = this.network.nodes.size;
        document.getElementById('statEdges').textContent = this.network.edges.length;

        // Check if path finding is possible
        let hasStart = false;
        let hasEnd = false;
        for (const [, node] of this.network.nodes) {
            if (node.isStart) hasStart = true;
            if (node.isEnd) hasEnd = true;
        }
        document.getElementById('findPathBtn').disabled = !(hasStart && hasEnd);

        // Update selected node panel
        const selectedNodePanel = document.getElementById('selectedNodePanel');
        if (this.renderer.selectedNode) {
            const node = this.network.nodes.get(this.renderer.selectedNode);
            if (node) {
                selectedNodePanel.style.display = 'block';
                document.getElementById('nodeNameInput').value = node.name;
                document.getElementById('nodePosX').value = Math.round(node.x);
                document.getElementById('nodePosY').value = Math.round(node.y);
            } else {
                selectedNodePanel.style.display = 'none';
            }
        } else {
            selectedNodePanel.style.display = 'none';
        }

        // Update selected edge panel
        const selectedEdgePanel = document.getElementById('selectedEdgePanel');
        if (this.renderer.selectedEdge) {
            const edge = this.network.edges.find(e => e.id === this.renderer.selectedEdge);
            if (edge) {
                selectedEdgePanel.style.display = 'block';
                document.getElementById('edgeWeightInput').value = edge.weight;
                document.getElementById('edgeCapacityInput').value = edge.capacity;
                document.getElementById('edgeLoadInput').value = edge.currentLoad;
                document.getElementById('edgeBidirectional').checked = edge.bidirectional;
            } else {
                selectedEdgePanel.style.display = 'none';
            }
        } else {
            selectedEdgePanel.style.display = 'none';
        }

        // Hide/show instructions
        const instructions = document.getElementById('instructions');
        if (this.network.nodes.size > 0) {
            instructions.style.display = 'none';
        } else {
            instructions.style.display = 'block';
        }
    }

    render() {
        this.renderer.render(this.network, {
            showWeights: this.showWeights,
            showCapacity: this.showCapacity
        });
    }

    loadPreset(presetName) {
        this.network.clear();
        this.clearPath();

        switch(presetName) {
            case 'simple':
                this.loadSimpleNetwork();
                break;
            case 'city':
                this.loadCityNetwork();
                break;
            case 'regional':
                this.loadRegionalNetwork();
                break;
            case 'complex':
                this.loadComplexNetwork();
                break;
        }

        this.renderer.resetView(this.network);
        this.updateUI();
        this.render();
    }

    loadSimpleNetwork() {
        const nodes = [
            { x: 200, y: 200, name: 'A', type: 'train' },
            { x: 400, y: 200, name: 'B', type: 'train' },
            { x: 300, y: 350, name: 'C', type: 'bus' },
            { x: 500, y: 350, name: 'D', type: 'train' }
        ];

        const nodeIds = nodes.map(n => this.network.addNode(n.x, n.y, n.name, n.type).id);

        this.network.addEdge(nodeIds[0], nodeIds[1], 50, 100, true, 'train');
        this.network.addEdge(nodeIds[0], nodeIds[2], 60, 80, true, 'bus');
        this.network.addEdge(nodeIds[1], nodeIds[3], 70, 100, true, 'train');
        this.network.addEdge(nodeIds[2], nodeIds[3], 50, 80, true, 'bus');

        this.network.nodes.get(nodeIds[0]).isStart = true;
        this.network.nodes.get(nodeIds[3]).isEnd = true;
    }

    loadCityNetwork() {
        const nodes = [
            { x: 150, y: 150, name: 'Downtown', type: 'train' },
            { x: 350, y: 150, name: 'Midtown', type: 'train' },
            { x: 550, y: 150, name: 'Uptown', type: 'train' },
            { x: 150, y: 300, name: 'West End', type: 'bus' },
            { x: 350, y: 300, name: 'Central', type: 'bus' },
            { x: 550, y: 300, name: 'East End', type: 'bus' },
            { x: 350, y: 450, name: 'Suburbs', type: 'road' }
        ];

        const nodeIds = nodes.map(n => this.network.addNode(n.x, n.y, n.name, n.type).id);

        // Train line
        this.network.addEdge(nodeIds[0], nodeIds[1], 40, 200, true, 'train');
        this.network.addEdge(nodeIds[1], nodeIds[2], 40, 200, true, 'train');

        // Bus lines
        this.network.addEdge(nodeIds[3], nodeIds[4], 35, 100, true, 'bus');
        this.network.addEdge(nodeIds[4], nodeIds[5], 35, 100, true, 'bus');

        // Connections
        this.network.addEdge(nodeIds[0], nodeIds[3], 30, 80, true, 'road');
        this.network.addEdge(nodeIds[1], nodeIds[4], 30, 80, true, 'road');
        this.network.addEdge(nodeIds[2], nodeIds[5], 30, 80, true, 'road');
        this.network.addEdge(nodeIds[4], nodeIds[6], 40, 120, true, 'road');

        // Set some capacity
        this.network.edges[0].currentLoad = 150;
        this.network.edges[2].currentLoad = 70;

        this.network.nodes.get(nodeIds[0]).isStart = true;
        this.network.nodes.get(nodeIds[6]).isEnd = true;
    }

    loadRegionalNetwork() {
        const nodes = [
            { x: 100, y: 200, name: 'City A', type: 'train' },
            { x: 250, y: 150, name: 'City B', type: 'train' },
            { x: 400, y: 200, name: 'City C', type: 'train' },
            { x: 250, y: 300, name: 'City D', type: 'bus' },
            { x: 550, y: 200, name: 'City E', type: 'train' },
            { x: 400, y: 350, name: 'City F', type: 'bus' }
        ];

        const nodeIds = nodes.map(n => this.network.addNode(n.x, n.y, n.name, n.type).id);

        this.network.addEdge(nodeIds[0], nodeIds[1], 80, 150, true, 'train');
        this.network.addEdge(nodeIds[1], nodeIds[2], 80, 150, true, 'train');
        this.network.addEdge(nodeIds[2], nodeIds[4], 70, 150, true, 'train');
        this.network.addEdge(nodeIds[0], nodeIds[3], 60, 100, true, 'bus');
        this.network.addEdge(nodeIds[3], nodeIds[2], 60, 100, true, 'bus');
        this.network.addEdge(nodeIds[2], nodeIds[5], 50, 100, true, 'bus');
        this.network.addEdge(nodeIds[3], nodeIds[5], 55, 100, true, 'road');

        this.network.nodes.get(nodeIds[0]).isStart = true;
        this.network.nodes.get(nodeIds[4]).isEnd = true;
    }

    loadComplexNetwork() {
        const gridSize = 4;
        const spacing = 150;
        const offsetX = 100;
        const offsetY = 100;
        const nodeIds = [];

        // Create grid
        for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
                const types = ['train', 'bus', 'road'];
                const type = types[(x + y) % 3];
                const node = this.network.addNode(
                    offsetX + x * spacing,
                    offsetY + y * spacing,
                    `${String.fromCharCode(65 + y)}${x + 1}`,
                    type
                );
                nodeIds.push(node.id);
            }
        }

        // Create edges
        for (let y = 0; y < gridSize; y++) {
            for (let x = 0; x < gridSize; x++) {
                const idx = y * gridSize + x;
                const types = ['train', 'bus', 'road'];

                // Horizontal edges
                if (x < gridSize - 1) {
                    const type = types[y % 3];
                    this.network.addEdge(nodeIds[idx], nodeIds[idx + 1], null, 100, true, type);
                }

                // Vertical edges
                if (y < gridSize - 1) {
                    const type = types[x % 3];
                    this.network.addEdge(nodeIds[idx], nodeIds[idx + gridSize], null, 100, true, type);
                }
            }
        }

        // Add some diagonal connections
        for (let i = 0; i < gridSize - 1; i++) {
            this.network.addEdge(nodeIds[i * gridSize + i], nodeIds[(i + 1) * gridSize + i + 1], null, 80, true, 'train');
        }

        // Set some capacity loads
        for (let i = 0; i < this.network.edges.length; i += 3) {
            this.network.edges[i].currentLoad = Math.floor(Math.random() * 80);
        }

        this.network.nodes.get(nodeIds[0]).isStart = true;
        this.network.nodes.get(nodeIds[nodeIds.length - 1]).isEnd = true;
    }

    exportNetwork() {
        const data = this.network.export();
        const json = JSON.stringify(data, null, 2);

        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'transport-network.json';
        a.click();
        URL.revokeObjectURL(url);
    }

    importNetwork() {
        const textarea = document.getElementById('importTextarea');
        try {
            const data = JSON.parse(textarea.value);
            this.network.import(data);
            this.clearPath();
            this.renderer.resetView(this.network);
            this.updateUI();
            this.render();
            document.getElementById('importModal').classList.remove('active');
            textarea.value = '';
        } catch (error) {
            alert('Invalid JSON data!');
        }
    }
}

// Initialize application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const app = new Application();

    // Load a default preset
    app.loadPreset('city');

    console.log('%c🚂 Transport Pathfinding Studio', 'color: #5555ff; font-size: 16px; font-weight: bold');
    console.log('Press ? for keyboard shortcuts');
});
