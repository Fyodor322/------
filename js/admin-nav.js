// Обновление навигации для админ панели
function updateAdminAuthLink() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const authLink = document.getElementById('adminAuthLink');
    
    if (authLink) {
        if (user.username) {
            authLink.textContent = user.username.toUpperCase();
            authLink.href = '#';
            authLink.style.position = 'relative';
            
            // Создаем выпадающее меню
            const dropdown = document.createElement('div');
            dropdown.className = 'user-dropdown';
            dropdown.innerHTML = '<a href="#" onclick="adminLogout()">ВЫЙТИ</a>';
            
            authLink.onclick = (e) => {
                e.preventDefault();
                const existing = document.querySelector('.user-dropdown');
                if (existing && existing.style.display === 'block') {
                    existing.style.display = 'none';
                } else {
                    dropdown.style.display = 'block';
                }
            };
            
            authLink.parentNode.style.position = 'relative';
            authLink.parentNode.appendChild(dropdown);
            
        } else {
            authLink.textContent = 'ADMIN';
            authLink.href = 'auth.html';
            authLink.onclick = null;
        }
    }
}

function adminLogout() {
    localStorage.removeItem('user');
    window.location.href = 'auth.html';
}

// Закрытие выпадающего меню при клике вне его
document.addEventListener('click', (e) => {
    const dropdown = document.querySelector('.user-dropdown');
    const authLink = document.getElementById('adminAuthLink');
    if (dropdown && authLink && !authLink.contains(e.target)) {
        dropdown.style.display = 'none';
    }
});

// Обновляем навигацию при загрузке
document.addEventListener('DOMContentLoaded', updateAdminAuthLink);