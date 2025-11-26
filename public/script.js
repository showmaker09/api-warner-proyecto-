const API_URL = '/api/pedidos';
let editingId = null;
let allPedidos = []; // Store all orders locally for filtering/sorting

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    fetchPedidos();

    document.getElementById('orderForm').addEventListener('submit', handleFormSubmit);

    // Add search listener
    document.getElementById('searchInput').addEventListener('input', (e) => {
        renderOrders(e.target.value);
    });
});

function checkAuth() {
    const employeeName = localStorage.getItem('pizza_employee');
    if (!employeeName) {
        window.location.href = 'login.html';
        return;
    }

    // Display user info
    const displayEmployeeName = document.getElementById('displayEmployeeName');
    const userInitial = document.getElementById('userInitial');
    const userBar = document.getElementById('userBar');

    if (displayEmployeeName) displayEmployeeName.textContent = employeeName;
    if (userInitial) userInitial.textContent = employeeName.charAt(0).toUpperCase();
    if (userBar) userBar.style.display = 'flex';
}

function logout() {
    localStorage.removeItem('pizza_employee');
    window.location.href = 'login.html';
}

// Make logout global
window.logout = logout;

// Fetch and display orders
async function fetchPedidos() {
    const grid = document.getElementById('ordersGrid');

    try {
        const response = await fetch(API_URL);
        allPedidos = await response.json(); // Store in global variable

        renderOrders(); // Render with default (empty) search

    } catch (error) {
        console.error('Error fetching pedidos:', error);
        grid.innerHTML = '<div class="loading-state">Error al cargar los pedidos 😕</div>';
    }
}

// Render orders with filtering and sorting
function renderOrders(searchTerm = '') {
    const grid = document.getElementById('ordersGrid');
    const countBadge = document.getElementById('orderCount');

    // 1. Filter by ID (if search term exists)
    let filteredPedidos = allPedidos;
    if (searchTerm) {
        filteredPedidos = allPedidos.filter(p =>
            String(p.id).includes(searchTerm)
        );
    }

    // 2. Sort by Urgency (Alta > Media > Baja)
    const urgencyWeight = { 'Alta': 3, 'Media': 2, 'Baja': 1 };

    filteredPedidos.sort((a, b) => {
        const weightA = urgencyWeight[a.urgencia] || 0;
        const weightB = urgencyWeight[b.urgencia] || 0;
        return weightB - weightA; // Descending order
    });

    // 3. Update UI
    countBadge.textContent = filteredPedidos.length;
    grid.innerHTML = '';

    if (filteredPedidos.length === 0) {
        grid.innerHTML = `
            <div class="loading-state">
                <p>${searchTerm ? 'No se encontraron pedidos con ese ID 🔍' : 'No hay pedidos activos 🍽️'}</p>
            </div>
        `;
        return;
    }

    filteredPedidos.forEach(pedido => {
        const card = createOrderCard(pedido);
        grid.appendChild(card);
    });
}

// Create HTML for a single order card
function createOrderCard(pedido) {
    const div = document.createElement('div');
    div.className = 'order-card';

    div.innerHTML = `
        <div class="order-header">
            <span class="order-id">#${String(pedido.id).padStart(4, '0')}</span>
            <span class="urgency-badge urgency-${pedido.urgencia}">${pedido.urgencia}</span>
        </div>
        <h3 class="client-name">${escapeHtml(pedido.cliente)}</h3>
        <p class="order-desc">${escapeHtml(pedido.descripcion)}</p>
        <div class="card-actions">
            <button class="btn-icon btn-edit" onclick="startEdit(${pedido.id})" title="Editar Pedido">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
            </button>
            <button class="btn-icon btn-delete" onclick="deletePedido(${pedido.id})" title="Eliminar Pedido">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
        </div>
    `;
    return div;
}

// Handle form submission (Create or Update)
async function handleFormSubmit(e) {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');

    submitBtn.disabled = true;
    submitText.textContent = editingId ? 'Actualizando...' : 'Enviando...';

    const pedidoData = {
        cliente: document.getElementById('cliente').value,
        descripcion: document.getElementById('descripcion').value,
        urgencia: document.getElementById('urgencia').value
    };

    try {
        const url = editingId ? `${API_URL}/${editingId}` : API_URL;
        const method = editingId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(pedidoData)
        });

        if (response.ok) {
            cancelEdit(); // Resets form and state
            fetchPedidos(); // Refresh list
        } else {
            alert('Error al procesar el pedido');
        }
    } catch (error) {
        console.error('Error processing pedido:', error);
        alert('Error de conexión');
    } finally {
        submitBtn.disabled = false;
        if (!editingId) submitText.textContent = 'Confirmar Pedido';
    }
}

// Start editing a pedido
async function startEdit(id) {
    try {
        // Fetch current data to ensure we have latest
        const response = await fetch(`${API_URL}/${id}`);
        if (!response.ok) throw new Error('Pedido no encontrado');

        const pedido = await response.json();

        // Populate form
        document.getElementById('cliente').value = pedido.cliente;
        document.getElementById('descripcion').value = pedido.descripcion;
        document.getElementById('urgencia').value = pedido.urgencia;

        // Update UI state
        editingId = id;
        document.getElementById('orderForm').classList.add('editing');
        document.getElementById('submitText').textContent = 'Actualizar Pedido';

        // Scroll to form
        document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });

    } catch (error) {
        console.error('Error fetching details:', error);
        alert('No se pudo cargar el pedido para editar');
    }
}

// Cancel edit mode
function cancelEdit() {
    editingId = null;
    document.getElementById('orderForm').reset();
    document.getElementById('orderForm').classList.remove('editing');
    document.getElementById('submitText').textContent = 'Confirmar Pedido';
}

// Delete order
async function deletePedido(id) {
    if (!confirm('¿Estás seguro de que quieres eliminar este pedido?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            if (editingId === id) cancelEdit(); // If we deleted the one being edited
            fetchPedidos();
        } else {
            alert('Error al eliminar el pedido');
        }
    } catch (error) {
        console.error('Error deleting pedido:', error);
    }
}

// Security helper
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions global
window.deletePedido = deletePedido;
window.startEdit = startEdit;
window.cancelEdit = cancelEdit;
