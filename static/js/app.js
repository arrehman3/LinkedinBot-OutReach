// Global variables
let allCompanies = [];
let filteredCompanies = [];
let selectedCompany = null;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    loadCompanies();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Search input with debouncing
    const searchInput = document.getElementById('searchInput');
    let searchTimeout;
    
    searchInput.addEventListener('input', function() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            searchCompanies();
        }, 300);
    });

    // Enter key in search
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchCompanies();
        }
    });
}

// Load companies from the API
async function loadCompanies() {
    try {
        showLoading(true);
        const response = await fetch('/api/companies');
        const companies = await response.json();
        
        allCompanies = companies;
        filteredCompanies = companies.slice(0, 50); // Show first 50 initially
        displayCompanies(filteredCompanies);
        updateCompanyCount();
        showLoading(false);
    } catch (error) {
        console.error('Error loading companies:', error);
        showError('Failed to load companies. Please try again.');
        showLoading(false);
    }
}

// Display companies in the list
function displayCompanies(companies) {
    const companiesList = document.getElementById('companiesList');
    companiesList.innerHTML = '';

    if (companies.length === 0) {
        companiesList.innerHTML = `
            <div class="list-group-item text-center text-muted">
                <i class="fas fa-search fa-2x mb-2"></i>
                <p>No companies found matching your criteria</p>
            </div>
        `;
        return;
    }

    companies.forEach(company => {
        const companyElement = createCompanyElement(company);
        companiesList.appendChild(companyElement);
    });
}

// Create a company list item element
function createCompanyElement(company) {
    const div = document.createElement('div');
    div.className = 'list-group-item';
    div.setAttribute('data-company-id', company.id);
    
    const statusClass = company.status === 'Active' ? 'status-active' : 'status-inactive';
    const statusIcon = company.status === 'Active' ? 'fa-check-circle' : 'fa-times-circle';
    
    div.innerHTML = `
        <div class="company-item">
            <div class="company-info">
                <div class="company-name">${escapeHtml(company.name)}</div>
                <div class="company-description">${escapeHtml(company.description || 'No description available')}</div>
                <div class="company-meta">
                    <i class="fas fa-map-marker-alt me-1"></i>${escapeHtml(company.location || 'Unknown')} 
                    <span class="mx-2">•</span>
                    <i class="fas fa-calendar me-1"></i>${company.year_founded || 'Unknown'}
                    <span class="mx-2">•</span>
                    <i class="fas ${statusIcon} me-1 ${statusClass}"></i>${company.status || 'Unknown'}
                </div>
            </div>
            <div class="company-badge">${company.batch || 'N/A'}</div>
        </div>
    `;
    
    div.addEventListener('click', () => selectCompany(company));
    return div;
}

// Select a company and show its details
function selectCompany(company) {
    selectedCompany = company;
    
    // Update active state in list
    document.querySelectorAll('.list-group-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-company-id="${company.id}"]`).classList.add('active');
    
    // Show company details
    displayCompanyDetails(company);
    
    // Hide message section when selecting new company
    document.getElementById('messageSection').classList.add('d-none');
}

// Display company details in the right panel
function displayCompanyDetails(company) {
    document.getElementById('noSelection').classList.add('d-none');
    document.getElementById('companyDetails').classList.remove('d-none');
    
    // Basic info
    document.getElementById('companyName').textContent = company.name;
    document.getElementById('companyDescription').textContent = company.description || 'No description available';
    document.getElementById('companyLocation').textContent = company.location || 'Unknown';
    document.getElementById('companyFounded').textContent = company.year_founded || 'Unknown';
    document.getElementById('companyBatch').textContent = company.batch || 'N/A';
    document.getElementById('companyTeamSize').textContent = company.team_size || 'Unknown';
    document.getElementById('companyFounders').textContent = company.founders || 'Unknown';
    
    // Tags
    const tagsContainer = document.getElementById('companyTags');
    tagsContainer.innerHTML = '';
    if (company.tags && company.tags !== '[]') {
        try {
            const tags = JSON.parse(company.tags.replace(/'/g, '"'));
            tags.forEach(tag => {
                const tagElement = document.createElement('span');
                tagElement.className = 'tag-badge';
                tagElement.textContent = tag;
                tagsContainer.appendChild(tagElement);
            });
        } catch (e) {
            // If parsing fails, display as plain text
            const tagElement = document.createElement('span');
            tagElement.className = 'tag-badge';
            tagElement.textContent = company.tags;
            tagsContainer.appendChild(tagElement);
        }
    } else {
        tagsContainer.innerHTML = '<span class="text-muted">No tags available</span>';
    }
    
    // Links
    const websiteLink = document.getElementById('companyWebsite');
    const linkedinLink = document.getElementById('companyLinkedIn');
    
    if (company.website && company.website !== 'nan') {
        websiteLink.href = company.website;
        websiteLink.classList.remove('d-none');
    } else {
        websiteLink.classList.add('d-none');
    }
    
    if (company.linkedin_url && company.linkedin_url !== 'nan') {
        linkedinLink.href = company.linkedin_url;
        linkedinLink.classList.remove('d-none');
    } else {
        linkedinLink.classList.add('d-none');
    }
}

// Search companies
async function searchCompanies() {
    const query = document.getElementById('searchInput').value.trim();
    const statusFilter = document.getElementById('statusFilter').value;
    
    try {
        showLoading(true);
        
        if (query) {
            // Use API search
            const response = await fetch('/api/search-companies', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ query: query })
            });
            const companies = await response.json();
            filteredCompanies = companies;
        } else {
            // Use local filtering
            filteredCompanies = allCompanies;
        }
        
        // Apply status filter
        if (statusFilter) {
            filteredCompanies = filteredCompanies.filter(company => 
                company.status === statusFilter
            );
        }
        
        // Limit results
        filteredCompanies = filteredCompanies.slice(0, 50);
        
        displayCompanies(filteredCompanies);
        updateCompanyCount();
        showLoading(false);
    } catch (error) {
        console.error('Error searching companies:', error);
        showError('Failed to search companies. Please try again.');
        showLoading(false);
    }
}

// Filter companies by status
function filterCompanies() {
    searchCompanies();
}

// Generate outreach message using Gemini API
async function generateOutreachMessage() {
    if (!selectedCompany) {
        showError('Please select a company first.');
        return;
    }
    
    try {
        // Show loading state
        const generateBtn = document.getElementById('generateMessageBtn');
        generateBtn.classList.add('loading');
        generateBtn.disabled = true;
        
        // Show loading modal
        const loadingModal = new bootstrap.Modal(document.getElementById('loadingModal'));
        loadingModal.show();
        
        // Call API
        const response = await fetch('/api/generate-message', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ company: selectedCompany })
        });
        
        const result = await response.json();
        
        if (result.message) {
            document.getElementById('generatedMessage').value = result.message;
            document.getElementById('messageSection').classList.remove('d-none');
            
            // Scroll to message section
            document.getElementById('messageSection').scrollIntoView({ 
                behavior: 'smooth', 
                block: 'nearest' 
            });
        } else {
            showError('Failed to generate message. Please try again.');
        }
        
        // Hide loading state
        generateBtn.classList.remove('loading');
        generateBtn.disabled = false;
        loadingModal.hide();
        
    } catch (error) {
        console.error('Error generating message:', error);
        showError('Failed to generate message. Please try again.');
        
        // Hide loading state
        const generateBtn = document.getElementById('generateMessageBtn');
        generateBtn.classList.remove('loading');
        generateBtn.disabled = false;
        
        const loadingModal = bootstrap.Modal.getInstance(document.getElementById('loadingModal'));
        if (loadingModal) {
            loadingModal.hide();
        }
    }
}

// Copy generated message to clipboard
function copyMessage() {
    const messageText = document.getElementById('generatedMessage').value;
    
    if (navigator.clipboard) {
        navigator.clipboard.writeText(messageText).then(() => {
            showSuccess('Message copied to clipboard!');
        }).catch(() => {
            fallbackCopyTextToClipboard(messageText);
        });
    } else {
        fallbackCopyTextToClipboard(messageText);
    }
}

// Fallback copy function for older browsers
function fallbackCopyTextToClipboard(text) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        showSuccess('Message copied to clipboard!');
    } catch (err) {
        showError('Failed to copy message to clipboard.');
    }
    
    document.body.removeChild(textArea);
}

// Open LinkedIn profile
function openLinkedIn() {
    if (selectedCompany && selectedCompany.linkedin_url && selectedCompany.linkedin_url !== 'nan') {
        window.open(selectedCompany.linkedin_url, '_blank');
    } else {
        showError('LinkedIn URL not available for this company.');
    }
}

// Update company count display
function updateCompanyCount() {
    const countElement = document.getElementById('companyCount');
    countElement.textContent = `${filteredCompanies.length} companies`;
}

// Show loading state
function showLoading(show) {
    // This can be expanded to show a global loading indicator
    if (show) {
        document.body.style.cursor = 'wait';
    } else {
        document.body.style.cursor = 'default';
    }
}

// Show success message
function showSuccess(message) {
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.className = 'position-fixed top-0 end-0 p-3';
    toast.style.zIndex = '9999';
    toast.innerHTML = `
        <div class="toast align-items-center text-white bg-success border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas fa-check-circle me-2"></i>${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    document.body.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast.querySelector('.toast'));
    bsToast.show();
    
    // Remove toast after it's hidden
    toast.addEventListener('hidden.bs.toast', () => {
        document.body.removeChild(toast);
    });
}

// Show error message
function showError(message) {
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.className = 'position-fixed top-0 end-0 p-3';
    toast.style.zIndex = '9999';
    toast.innerHTML = `
        <div class="toast align-items-center text-white bg-danger border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas fa-exclamation-circle me-2"></i>${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    document.body.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast.querySelector('.toast'));
    bsToast.show();
    
    // Remove toast after it's hidden
    toast.addEventListener('hidden.bs.toast', () => {
        document.body.removeChild(toast);
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
} 