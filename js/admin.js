let dishes = [];

// Загрузка всех блюд
async function loadDishes() {
    try {
        const response = await fetch('/api/dishes');
        dishes = await response.json();
        displayDishes();
    } catch (error) {
        console.error('Ошибка загрузки блюд:', error);
    }
}

// Отображение блюд
function displayDishes() {
    const container = document.getElementById('dishesList');
    const categories = {
        'appetizers': 'Закуски',
        'salads': 'Салаты',
        'main-dishes': 'Основные блюда',
        'sides': 'Гарниры',
        'sauces': 'Соусы',
        'alcoholic': 'Алкогольные напитки',
        'non-alcoholic': 'Безалкогольные напитки'
    };

    container.innerHTML = dishes.map(dish => `
        <div class="dish-item">
            <div class="dish-info">
                <h4>${dish.name}</h4>
                <p>${dish.description}</p>
                <span class="dish-category">${categories[dish.category]}</span>
            </div>
            <div class="dish-price">${dish.price}₽</div>
            <div class="dish-actions">
                <button class="btn btn-small" onclick="editDish(${dish.id})">ИЗМЕНИТЬ</button>
                <button class="btn btn-small btn-danger" onclick="deleteDish(${dish.id})">УДАЛИТЬ</button>
            </div>
        </div>
    `).join('');
}

// Показать форму добавления
function showAddForm() {
    document.getElementById('addForm').style.display = 'block';
    document.getElementById('dishForm').reset();
}

// Скрыть форму добавления
function hideAddForm() {
    document.getElementById('addForm').style.display = 'none';
}

// Добавление/обновление блюда
document.getElementById('dishForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('name', document.getElementById('dishName').value);
    formData.append('description', document.getElementById('dishDescription').value);
    formData.append('weight', document.getElementById('dishWeight').value);
    formData.append('price', document.getElementById('dishPrice').value);
    formData.append('category', document.getElementById('dishCategory').value);
    
    const imageFile = document.getElementById('dishImage').files[0];
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        const response = await fetch('/api/dishes', {
            method: 'POST',
            body: formData
        });

        if (response.ok) {
            hideAddForm();
            loadDishes();
            alert('Блюдо добавлено успешно!');
        } else {
            const errorData = await response.json();
            console.error('Ошибка сервера:', errorData);
            alert('Ошибка при добавлении блюда: ' + (errorData.error || 'Неизвестная ошибка'));
        }
    } catch (error) {
        console.error('Ошибка добавления блюда:', error);
        alert('Ошибка при добавлении блюда: ' + error.message);
    }
});

// Удаление блюда
async function deleteDish(id) {
    if (confirm('Вы уверены, что хотите удалить это блюдо?')) {
        try {
            const response = await fetch(`/api/dishes/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                loadDishes();
                alert('Блюдо удалено успешно!');
            }
        } catch (error) {
            console.error('Ошибка удаления блюда:', error);
            alert('Ошибка при удалении блюда');
        }
    }
}

// Редактирование блюда (упрощенная версия)
function editDish(id) {
    const dish = dishes.find(d => d.id === id);
    if (dish) {
        document.getElementById('dishName').value = dish.name;
        document.getElementById('dishDescription').value = dish.description || '';
        document.getElementById('dishWeight').value = dish.weight || '';
        document.getElementById('dishPrice').value = dish.price;
        document.getElementById('dishCategory').value = dish.category;
        showAddForm();
    }
}

// Функция выхода
function logout() {
    sessionStorage.removeItem('adminAuth');
    window.location.href = 'login.html';
}

// Загрузка при старте
document.addEventListener('DOMContentLoaded', loadDishes);