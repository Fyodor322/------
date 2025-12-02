// Загрузка меню с сервера
async function loadMenu() {
    try {
        const response = await fetch('/api/dishes');
        const dishes = await response.json();
        
        const categories = {
            'appetizers': 'ЗАКУСКИ',
            'salads': 'САЛАТЫ',
            'main-dishes': 'ОСНОВНЫЕ БЛЮДА',
            'sides': 'ГАРНИРЫ',
            'sauces': 'СОУСЫ',
            'alcoholic': 'АЛКОГОЛЬНЫЕ НАПИТКИ',
            'non-alcoholic': 'БЕЗАЛКОГОЛЬНЫЕ НАПИТКИ'
        };
        
        Object.keys(categories).forEach(category => {
            const container = document.getElementById(category);
            const categoryDishes = dishes.filter(dish => dish.category === category);
            
            container.innerHTML = categoryDishes.map(dish => `
                <div class="menu-item">
                    <div class="dish-image">
                        ${dish.image ? `<img src="${dish.image}" alt="${dish.name}">` : 'Фото блюда'}
                    </div>
                    <div class="item-content">
                        <div class="item-info">
                            <h4>${dish.name} ${dish.weight ? `<span class="weight">${dish.weight}</span>` : ''}</h4>
                            ${dish.description ? `<p>${dish.description}</p>` : ''}
                        </div>
                        <div class="item-price">${dish.price} ₽</div>
                    </div>
                </div>
            `).join('');
        });
        
    } catch (error) {
        console.error('Ошибка загрузки меню:', error);
    }
}

// Загружаем меню при загрузке страницы
document.addEventListener('DOMContentLoaded', loadMenu);