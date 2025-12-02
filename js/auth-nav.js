// Проверка авторизации и обновление навигации
function updateAuthLink() {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const authLink = document.getElementById('authLink');
    
    if (authLink) {
        if (user.username) {
            authLink.textContent = user.username.toUpperCase();
            authLink.href = '#';
            authLink.style.position = 'relative';
            
            // Создаем выпадающее меню
            const dropdown = document.createElement('div');
            dropdown.className = 'user-dropdown';
            
            if (user.role === 'guest') {
                dropdown.innerHTML = '<a href="#" onclick="promptLogin()">ВОЙТИ/РЕГИСТРАЦИЯ</a>';
            } else {
                dropdown.innerHTML = '<a href="#" onclick="logout()">ВЫЙТИ</a>';
            }
            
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
            authLink.textContent = 'ВХОД';
            authLink.href = 'auth.html';
            authLink.onclick = null;
        }
    }
}

function promptLogin() {
    const choice = confirm('Для полного доступа к функциям сайта рекомендуем зарегистрироваться.\n\nНажмите "ОК" для перехода на страницу входа или "Отмена" для отмены.');
    if (choice) {
        window.location.href = 'auth.html';
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'auth.html';
}

// Закрытие выпадающего меню при клике вне его
document.addEventListener('click', (e) => {
    const dropdown = document.querySelector('.user-dropdown');
    const authLink = document.getElementById('authLink');
    if (dropdown && !authLink.contains(e.target)) {
        dropdown.style.display = 'none';
    }
});

// Обновляем навигацию при загрузке
document.addEventListener('DOMContentLoaded', updateAuthLink);