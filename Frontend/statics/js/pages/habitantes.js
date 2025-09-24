// Módulo para la gestión de habitantes - Versión completa
import { ApiClient } from '../modules/api.js';

export class HabitantesManager {
    static currentPage = 1;
    static pageSize = 10;
    static allData = [];
    static filteredData = [];
    static currentFilters = {};

    static init() {
        console.log('Inicializando gestor de habitantes...');
        this.setupEventListeners();
        this.loadHabitantes();
    }

    static setupEventListeners() {
        // Botón para abrir modal de filtros
        document.getElementById('OpenFilterModal')?.addEventListener('click', () => {
            this.openFiltersModal();
        });

        // Select all checkbox
        document.getElementById('SelectAll')?.addEventListener('change', (e) => {
            this.toggleSelectAll(e.target.checked);
        });

        // Paginación
        document.getElementById('pageSizeSelect')?.addEventListener('change', (e) => {
            this.pageSize = parseInt(e.target.value);
            this.currentPage = 1;
            this.renderTable();
        });

        // Botones de paginación
        document.getElementById('prevPage')?.addEventListener('click', () => this.prevPage());
        document.getElementById('nextPage')?.addEventListener('click', () => this.nextPage());
    }

    static async loadHabitantes() {
        try {
            console.log('Cargando habitantes desde API...');
            const response = await ApiClient.getHabitantes();
            
            if (response.success) {
                console.log('Habitantes cargados:', response.habitantes.length);
                this.allData = response.habitantes;
                this.filteredData = [...this.allData];
                this.renderTable();
            } else {
                console.error('Error loading habitantes:', response.message);
                this.showError(response.message || 'Error al cargar los datos de habitantes');
            }
        } catch (error) {
            console.error('Error loading habitantes:', error);
            this.showError('Error de conexión al cargar habitantes');
        }
    }

    static renderTable() {
        const tbody = document.querySelector('#TablaHabitantes tbody');
        if (!tbody) {
            console.error('No se encontró el tbody de la tabla');
            return;
        }

        const startIndex = (this.currentPage - 1) * this.pageSize;
        const endIndex = startIndex + this.pageSize;
        const pageData = this.filteredData.slice(startIndex, endIndex);

        tbody.innerHTML = pageData.map(item => `
            <tr data-id="${item.IdHabitante || item.id || ''}">
                <td><input type="checkbox" class="row-checkbox" data-id="${item.IdHabitante || item.id || ''}" onchange="HabitantesManager.updateBulkActions()"></td>
                <td class="col-id">${item.IdHabitante || item.id || ''}</td>
                <td class="col-tipo-doc">${this.getTipoDocumento(item.IdTipoDocumento || item.tipo_documento)}</td>
                <td class="col-num-doc">${item.NumeroDocumento || item.numero_documento || item.documento || ''}</td>
                <td class="col-nombres">${item.Nombre || item.nombre || ''}</td>
                <td class="col-apellidos">${item.Apellido || item.apellido || ''}</td>
                <td class="col-fecha-nacimiento">${this.formatDate(item.FechaNacimiento || item.fecha_nacimiento)}</td>
                <td class="col-hijos">${item.Hijos || item.hijos || item.numero_hijos || 0}</td>
                <td class="col-sexo">${item.Sexo || item.sexo || ''}</td>
                <td class="col-familia">${this.getNombreFamilia(item.IdGrupoFamiliar || item.familia_id)}</td>
                <td class="col-sector">${this.getSector(item.IdSector || item.sector_id)}</td>
                <td class="col-estado-civil">${this.getEstadoCivil(item.IdEstadoCivil || item.estado_civil_id)}</td>
                <td class="col-poblacion">${this.getTipoPoblacion(item.IdTipoPoblacion || item.tipo_poblacion_id)}</td>
                <td class="col-religion">${item.TipoReligion || item.religion || item.religion_tipo || 'Católico'}</td>
                <td class="col-sacramentos">${this.getSacramentos(item.sacramentos)}</td>
                <td class="col-direccion">${item.Direccion || item.direccion || ''}</td>
                <td class="col-celular">${item.Telefono || item.telefono || item.celular || ''}</td>
                <td class="col-email">${item.CorreoElectronico || item.email || item.correo || ''}</td>
                <td class="col-discapacidad">${item.DiscapacidadParaAsistir || item.discapacidad || 'Ninguna'}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-edit btn-sm">Editar</button>
                        <button class="btn btn-delete btn-sm">Eliminar</button>
                        <button class="btn btn-print btn-sm">Imprimir</button>
                    </div>
                </td>
            </tr>
        `).join('');

        this.updatePaginationInfo();
        this.updateBulkActions();
    }

    // Helper methods para datos
    static getTipoDocumento(idTipoDoc) {
        const tiposDocumento = {
            1: 'CC', // Cédula de Ciudadanía
            2: 'TI', // Tarjeta de Identidad
            3: 'CE', // Cédula de Extranjería
            4: 'PA', // Pasaporte
            5: 'RC'  // Registro Civil
        };
        return tiposDocumento[idTipoDoc] || 'CC';
    }

    static getNombreFamilia(idGrupoFamiliar) {
        return idGrupoFamiliar ? `Familia ${idGrupoFamiliar}` : 'Sin familia';
    }

    static getSector(idSector) {
        const sectores = {
            1: 'Norte',
            2: 'Sur', 
            3: 'Este',
            4: 'Oeste',
            5: 'Centro'
        };
        return sectores[idSector] || `Sector ${idSector}`;
    }

    static getEstadoCivil(idEstadoCivil) {
        const estados = {
            1: 'Soltero',
            2: 'Casado',
            3: 'Divorciado', 
            4: 'Viudo',
            5: 'Unión Libre'
        };
        return estados[idEstadoCivil] || 'Soltero';
    }

    static getTipoPoblacion(idTipoPoblacion) {
        const tipos = {
            1: 'Infantil',
            2: 'Juvenil',
            3: 'Adulto',
            4: 'Adulto Mayor',
            5: 'Familiar'
        };
        return tipos[idTipoPoblacion] || 'Adulto';
    }

    static getSacramentos(sacramentos) {
        if (!sacramentos || !Array.isArray(sacramentos)) return 'Ninguno';
        
        const nombresSacramentos = sacramentos.map(s => {
            if (typeof s === 'string') return s;
            return s.Descripcion || s.sacramento || s.nombre || 'Sacramento';
        });
        
        return nombresSacramentos.join(', ') || 'Ninguno';
    }

    static formatDate(dateString) {
        if (!dateString) return '';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('es-ES');
        } catch (error) {
            return dateString;
        }
    }

    static updatePaginationInfo() {
        const total = this.filteredData.length;
        const start = ((this.currentPage - 1) * this.pageSize) + 1;
        const end = Math.min(start + this.pageSize - 1, total);

        document.getElementById('startRecord').textContent = start;
        document.getElementById('endRecord').textContent = end;
        document.getElementById('totalRecords').textContent = total;
        document.getElementById('currentPage').textContent = this.currentPage;

        // Habilitar/deshabilitar botones de paginación
        document.getElementById('prevPage').disabled = this.currentPage === 1;
        document.getElementById('nextPage').disabled = this.currentPage >= Math.ceil(total / this.pageSize);
    }

    static toggleSelectAll(checked) {
        const checkboxes = document.querySelectorAll('.row-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = checked;
        });
        this.updateBulkActions();
    }

    static updateBulkActions() {
        const checkboxes = document.querySelectorAll('.row-checkbox:checked');
        const bulkActions = document.getElementById('bulkActions');
        const selectedCount = document.getElementById('selectedCount');
        
        if (checkboxes.length > 0) {
            bulkActions.classList.add('active');
            selectedCount.textContent = `${checkboxes.length} seleccionados`;
        } else {
            bulkActions.classList.remove('active');
        }
        
        // Update select all checkbox state
        const allCheckboxes = document.querySelectorAll('.row-checkbox');
        const selectAll = document.getElementById('SelectAll');
        selectAll.checked = checkboxes.length === allCheckboxes.length;
    }

    static openFiltersModal() {
        const modal = document.getElementById('filtersModal');
        modal.style.display = 'block';
    }

    static closeFiltersModal() {
        const modal = document.getElementById('filtersModal');
        modal.style.display = 'none';
    }

    static applyFilters() {
        this.currentFilters = this.getCurrentFilters();
        this.filterTable();
        this.closeFiltersModal();
    }

    static getCurrentFilters() {
        const filters = {};
        
        // Filtros de texto
        filters.numDoc = document.getElementById('numDocFilter').value.toLowerCase();
        filters.nombres = document.getElementById('nombresFilter').value.toLowerCase();
        filters.apellidos = document.getElementById('apellidosFilter').value.toLowerCase();
        filters.email = document.getElementById('emailFilter').value.toLowerCase();
        filters.celular = document.getElementById('celularFilter').value.toLowerCase();
        filters.direccion = document.getElementById('direccionFilter').value.toLowerCase();
        
        // Filtros de selección múltiple
        filters.tiposDoc = this.getSelectedValues('tipoDoc');
        filters.sectores = this.getSelectedValues('sector');
        filters.estadosCiviles = this.getSelectedValues('estadoCivil');
        filters.religiones = this.getSelectedValues('religion');
        filters.sexos = this.getSelectedValues('sexo');
        filters.poblaciones = this.getSelectedValues('poblacion');
        
        return filters;
    }

    static getSelectedValues(name) {
        return Array.from(document.querySelectorAll(`input[name="${name}"]:checked`))
                   .map(cb => cb.value);
    }

    static filterTable() {
        const rows = document.querySelectorAll('#TablaHabitantes tbody tr');
        const filters = this.currentFilters;
        
        rows.forEach(row => {
            const cells = row.querySelectorAll('td');
            let showRow = true;
            
            // Filtros de texto
            if (filters.numDoc && !cells[3].textContent.toLowerCase().includes(filters.numDoc)) 
                showRow = false;
            if (filters.nombres && !cells[4].textContent.toLowerCase().includes(filters.nombres)) 
                showRow = false;
            if (filters.apellidos && !cells[5].textContent.toLowerCase().includes(filters.apellidos)) 
                showRow = false;
            if (filters.email && !cells[17].textContent.toLowerCase().includes(filters.email)) 
                showRow = false;
            if (filters.celular && !cells[16].textContent.toLowerCase().includes(filters.celular)) 
                showRow = false;
            if (filters.direccion && !cells[15].textContent.toLowerCase().includes(filters.direccion)) 
                showRow = false;
            
            // Filtros de selección múltiple
            if (filters.tiposDoc.length > 0 && !filters.tiposDoc.includes(cells[2].textContent.trim())) 
                showRow = false;
            if (filters.sectores.length > 0 && !filters.sectores.some(sector => cells[10].textContent.includes(sector))) 
                showRow = false;
            if (filters.estadosCiviles.length > 0 && !filters.estadosCiviles.some(estado => cells[11].textContent.includes(estado))) 
                showRow = false;
            if (filters.religiones.length > 0 && !filters.religiones.some(religion => cells[13].textContent.includes(religion))) 
                showRow = false;
            if (filters.sexos.length > 0 && !filters.sexos.some(sexo => cells[8].textContent.includes(sexo))) 
                showRow = false;
            if (filters.poblaciones.length > 0 && !filters.poblaciones.some(poblacion => cells[12].textContent.includes(poblacion))) 
                showRow = false;
            
            row.style.display = showRow ? '' : 'none';
        });
        
        this.currentPage = 1;
        this.updatePaginationInfo();
    }

    static clearAllFilters() {
        // Limpiar campos de texto
        document.getElementById('numDocFilter').value = '';
        document.getElementById('nombresFilter').value = '';
        document.getElementById('apellidosFilter').value = '';
        document.getElementById('emailFilter').value = '';
        document.getElementById('celularFilter').value = '';
        document.getElementById('direccionFilter').value = '';
        
        // Desmarcar checkboxes de filtros
        const filterCheckboxes = document.querySelectorAll('#filtersModal input[type="checkbox"]:not([id^="col-"])');
        filterCheckboxes.forEach(cb => cb.checked = false);
        
        // Resetear filtros
        this.currentFilters = {};
        
        // Mostrar todas las filas
        const rows = document.querySelectorAll('#TablaHabitantes tbody tr');
        rows.forEach(row => row.style.display = '');
        
        this.updatePaginationInfo();
    }

    static nextPage() {
        const totalPages = Math.ceil(this.filteredData.length / this.pageSize);
        if (this.currentPage < totalPages) {
            this.currentPage++;
            this.renderTable();
        }
    }

    static prevPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderTable();
        }
    }

    static showError(message) {
        console.error(message);
        alert(message);
    }
}

// Hacer funciones globales disponibles para HTML
window.HabitantesManager = HabitantesManager;
window.toggleColumn = (columnClass) => {
    const columns = document.querySelectorAll(`.col-${columnClass}`);
    const checkbox = document.getElementById(`col-${columnClass}`);
    
    columns.forEach(column => {
        column.style.display = checkbox.checked ? '' : 'none';
    });
};

window.toggleAccordion = (section) => {
    const header = document.querySelector(`#${section}-content`).previousElementSibling;
    const content = document.getElementById(`${section}-content`);
    const icon = header.querySelector('.accordion-icon');
    
    header.classList.toggle('active');
    content.classList.toggle('active');
    
    if (header.classList.contains('active')) {
        icon.style.transform = 'rotate(180deg)';
    } else {
        icon.style.transform = 'rotate(0deg)';
    }
};

/*/ Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    HabitantesManager.init();
});*/