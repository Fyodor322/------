function showLogin() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    document.querySelectorAll('.tab-btn')[0].classList.add('active');
    document.querySelectorAll('.tab-btn')[1].classList.remove('active');
}

function showRegister() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    document.querySelectorAll('.tab-btn')[0].classList.remove('active');
    document.querySelectorAll('.tab-btn')[1].classList.add('active');
}

function showMessage(text, isError = false) {
    const message = document.getElementById('message');
    message.textContent = text;
    message.style.display = 'block';
    message.style.color = isError ? '#dc3545' : '#d4af37';
}

// Вход
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        let data;
        if (window.mockAPI) {
            data = await window.mockAPI.login(username, password);
        } else {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            data = await response.json();
        }
        
        if (data.success) {
            localStorage.setItem('user', JSON.stringify(data));
            if (data.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'index.html';
            }
        } else {
            showMessage(data.error || 'Неверные данные', true);
        }
    } catch (error) {
        showMessage('Ошибка подключения', true);
    }
});

// Регистрация
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('registerUsername').value;
    const password = document.getElementById('registerPassword').value;
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Регистрация успешна! Теперь войдите в систему.');
            showLogin();
        } else {
            showMessage(data.error, true);
        }
    } catch (error) {
        showMessage('Ошибка подключения', true);
    }
});

// Войти как гость
function loginAsGuest() {
    const choice = confirm('Для полного доступа к функциям сайта рекомендуем зарегистрироваться.\n\nНажмите "ОК" для регистрации или "Отмена" для продолжения как гость.');
    
    if (choice) {
        showRegister();
    } else {
        localStorage.setItem('user', JSON.stringify({
            username: 'Гость',
            role: 'guest',
            userId: null
        }));
        window.location.href = 'index.html';
    }
}