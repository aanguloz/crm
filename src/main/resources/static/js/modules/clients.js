import { apiClient } from '../core/apiClient.js';
import { showToast, closeModal, escapeHtml } from '../core/ui.js';
import { canDo } from '../main.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BASE_PATH = '/clients';

let crmClients = [];

function normalizeUuid(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

function isValidUuid(value) {
    return UUID_REGEX.test(normalizeUuid(value));
}

function parseAmount(value) {
    if (value === null || value === undefined || value === '') return 0;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function formatCurrency(value) {
    return parseAmount(value).toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    });
}

function normalizeClientDto(raw) {
    const id = normalizeUuid(raw?.id);
    return {
        id,
        identifier: raw?.identifier ?? '',
        fullName: raw?.fullName ?? '',
        company: raw?.company ?? '',
        email: raw?.email ?? '',
        phone: raw?.phone ?? '',
        sector: raw?.sector ?? '',
        status: raw?.status ?? 'LEAD',
        estimatedValue: parseAmount(raw?.estimatedValue),
        ownerId: normalizeUuid(raw?.ownerId) || null,
        createdAt: raw?.createdAt ?? null
    };
}

export async function loadClients() {
    await renderClientsTable(true);
}

export async function renderClientsTable(fetchFromServer = false) {
    const tbody = document.getElementById('clientsTableBody');
    if (!tbody) return;

    const search = (document.getElementById('clientSearchInput')?.value || '').trim().toLowerCase();
    const statusFilter = document.getElementById('clientStatusFilter')?.value || '';

    if (fetchFromServer) {
        try {
            const query = search ? `?filter=${encodeURIComponent(search)}` : '';
            const data = await apiClient.get(`${BASE_PATH}${query}`);

            if (Array.isArray(data)) {
                crmClients = data
                    .map(normalizeClientDto)
                    .filter(client => isValidUuid(client.id));
            } else {
                console.error('Respuesta inesperada de /clients:', data);
                crmClients = [];
            }
        } catch (error) {
            console.error('Error al cargar clientes:', error);
            showToast(error.message || 'Error al conectar con el servidor.', 'error');
            crmClients = [];
        }
    }

    const filtered = crmClients.filter(c => {
        const matchesText =
            c.fullName.toLowerCase().includes(search) ||
            c.company.toLowerCase().includes(search) ||
            c.email.toLowerCase().includes(search) ||
            c.identifier.toLowerCase().includes(search);
        const matchesStatus = !statusFilter || c.status === statusFilter;
        return matchesText && matchesStatus;
    });

    const countBadge = document.getElementById('navClientCount');
    if (countBadge) countBadge.textContent = String(crmClients.length);

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="py-10 text-center text-slate-500 text-sm">No hay clientes registrados.</td></tr>`;
        return;
    }

    const statusBadges = {
        LEAD: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
        QUALIFY: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
        CUSTOMER: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
        CHURNED: 'bg-rose-500/10 text-rose-400 border-rose-500/20'
    };

    const canUpdate = typeof canDo === 'function' ? canDo('MOD_CLIENTS', 'ACT_UPDATE') : true;
    const canDelete = typeof canDo === 'function' ? canDo('MOD_CLIENTS', 'ACT_DELETE') : true;

    tbody.innerHTML = filtered.map(c => {
        const idAttr = escapeHtml(c.id);
        const badgeClass = statusBadges[c.status] || 'bg-slate-500/10 text-slate-300 border-slate-500/20';

        return `
            <tr class="hover:bg-slate-800/30 transition-colors" data-client-id="${idAttr}">
                <td class="py-3.5 px-4">
                    <p class="font-semibold text-white">${escapeHtml(c.company)}</p>
                    <p class="text-xs text-slate-400">${escapeHtml(c.fullName)}</p>
                </td>
                <td class="py-3.5 px-4">
                    <p class="text-xs text-slate-300 font-mono">${escapeHtml(c.email)}</p>
                    <p class="text-[11px] text-slate-500">${escapeHtml(c.phone || '-')}</p>
                </td>
                <td class="py-3.5 px-4 text-xs text-slate-300">${escapeHtml(c.sector)}</td>
                <td class="py-3.5 px-4">
                    <span class="inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeClass}">${escapeHtml(c.status)}</span>
                </td>
                <td class="py-3.5 px-4 font-mono text-xs text-emerald-400 font-semibold">$${formatCurrency(c.estimatedValue)}</td>
                <td class="py-3.5 px-4 text-right space-x-1">
                    ${canUpdate ? `<button type="button" class="js-edit-client p-1.5 text-slate-400 hover:text-indigo-400 rounded-lg hover:bg-indigo-500/10" data-id="${idAttr}" title="Editar"><i class="fa-solid fa-pen-to-square"></i></button>` : ''}
                    ${canDelete ? `<button type="button" class="js-delete-client p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-500/10" data-id="${idAttr}" title="Eliminar"><i class="fa-solid fa-trash-can"></i></button>` : ''}
                </td>
            </tr>
        `;
    }).join('');
}

document.addEventListener('click', (event) => {
    const editBtn = event.target.closest('.js-edit-client');
    if (editBtn) {
        event.preventDefault();
        event.stopPropagation();
        openClientModal(editBtn.getAttribute('data-id'));
        return;
    }

    const deleteBtn = event.target.closest('.js-delete-client');
    if (deleteBtn) {
        event.preventDefault();
        event.stopPropagation();
        deleteClient(deleteBtn.getAttribute('data-id'));
    }
});

export function resetClientFilters() {
    const searchInput = document.getElementById('clientSearchInput');
    const statusFilter = document.getElementById('clientStatusFilter');
    if (searchInput) searchInput.value = '';
    if (statusFilter) statusFilter.value = '';
    renderClientsTable(true);
}

function setFieldValue(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value;
}

export async function openClientModal(id = null) {
    const modal = document.getElementById('clientModal');
    if (!modal) {
        console.error('No se encontró #clientModal en el DOM.');
        return;
    }

    const cleanId = normalizeUuid(id);

    if (cleanId) {
        if (!isValidUuid(cleanId)) {
            showToast('ID de cliente inválido.', 'error');
            return;
        }

        let client = crmClients.find(item => item.id === cleanId);
        if (!client) {
            try {
                const raw = await apiClient.get(`${BASE_PATH}/${cleanId}`);
                client = normalizeClientDto(raw);
            } catch (error) {
                console.error('Error al consultar cliente por UUID:', error);
                showToast('No se encontró el cliente en el servidor.', 'error');
                return;
            }
        }

        if (!isValidUuid(client.id)) {
            showToast('El servidor devolvió un UUID inválido.', 'error');
            return;
        }

        const titleEl = document.getElementById('clientModalTitle');
        if (titleEl) titleEl.textContent = 'Editar Cliente / Lead';

        setFieldValue('clientEditId', client.id);
        setFieldValue('clientIdentifier', client.identifier);
        setFieldValue('clientName', client.fullName);
        setFieldValue('clientCompany', client.company);
        setFieldValue('clientEmail', client.email);
        setFieldValue('clientPhone', client.phone);
        setFieldValue('clientIndustry', client.sector);
        setFieldValue('clientStatus', client.status);
        setFieldValue('clientValue', String(parseAmount(client.estimatedValue)));
    } else {
        const titleEl = document.getElementById('clientModalTitle');
        if (titleEl) titleEl.textContent = 'Registrar Nuevo Cliente / Lead';

        setFieldValue('clientEditId', '');
        setFieldValue('clientIdentifier', 'CLI-' + Math.floor(1000 + Math.random() * 9000));
        setFieldValue('clientName', '');
        setFieldValue('clientCompany', '');
        setFieldValue('clientEmail', '');
        setFieldValue('clientPhone', '');
        setFieldValue('clientIndustry', 'Tecnología');
        setFieldValue('clientStatus', 'LEAD');
        setFieldValue('clientValue', '5000');
    }

    modal.classList.remove('hidden');
}

export async function handleSaveClient(event) {
    event.preventDefault();

    const editId = normalizeUuid(document.getElementById('clientEditId')?.value);
    const rawValue = document.getElementById('clientValue')?.value;
    const numericValue = Number(rawValue);

    if (!Number.isFinite(numericValue) || numericValue < 0) {
        showToast('Ingresa un monto estimado válido.', 'error');
        return;
    }

    const payload = {
        identifier: (document.getElementById('clientIdentifier')?.value || '').trim(),
        fullName: (document.getElementById('clientName')?.value || '').trim(),
        company: (document.getElementById('clientCompany')?.value || '').trim(),
        email: (document.getElementById('clientEmail')?.value || '').trim(),
        phone: (document.getElementById('clientPhone')?.value || '').trim(),
        sector: (document.getElementById('clientIndustry')?.value || '').trim(),
        status: document.getElementById('clientStatus')?.value || 'LEAD',
        estimatedValue: numericValue
    };

    try {
        if (editId) {
            if (!isValidUuid(editId)) {
                showToast('ID de cliente inválido para actualizar.', 'error');
                return;
            }
            await apiClient.put(`${BASE_PATH}/${editId}`, payload);
            showToast('Cliente actualizado correctamente.', 'success');
        } else {
            await apiClient.post(BASE_PATH, payload);
            showToast('Cliente registrado exitosamente.', 'success');
        }

        closeModal('clientModal');
        await renderClientsTable(true);
    } catch (error) {
        console.error('Error al guardar cliente:', error);
        showToast(error.message || 'Error al guardar cliente.', 'error');
    }
}

export async function deleteClient(id) {
    const cleanId = normalizeUuid(id);
    if (!isValidUuid(cleanId)) {
        showToast('ID de cliente inválido.', 'error');
        return;
    }

    try {
        await apiClient.del(`${BASE_PATH}/${cleanId}`);
        showToast('Cliente eliminado.', 'info');
        await renderClientsTable(true);
    } catch (error) {
        console.error('Error al eliminar cliente:', error);
        showToast(error.message || 'Error al eliminar cliente.', 'error');
    }
}

window.renderClientsTable = () => renderClientsTable(false);
window.resetClientFilters = resetClientFilters;
window.openClientModal = openClientModal;
window.handleSaveClient = handleSaveClient;
window.deleteClient = deleteClient;