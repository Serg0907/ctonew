class UberFareEstimator {
    constructor() {
        this.baseFare = 2.5; // Базовая стоимость
        this.costPerKm = 1.8; // Стоимость за км
        this.costPerMinute = 0.3; // Стоимость за минуту
        this.minFare = 5.0; // Минимальная стоимость
        
        this.initializeElements();
        this.bindEvents();
    }
    
    initializeElements() {
        this.startPointInput = document.getElementById('startPoint');
        this.endPointInput = document.getElementById('endPoint');
        this.calculateBtn = document.getElementById('calculateBtn');
        this.resultsContainer = document.getElementById('results');
        this.loadingContainer = document.getElementById('loading');
        this.errorContainer = document.getElementById('error');
        this.distanceElement = document.getElementById('distance');
        this.fareElement = document.getElementById('fare');
        this.durationElement = document.getElementById('duration');
    }
    
    bindEvents() {
        this.calculateBtn.addEventListener('click', () => this.calculateFare());
        
        // Добавляем обработчик для Enter
        [this.startPointInput, this.endPointInput].forEach(input => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.calculateFare();
                }
            });
        });
    }
    
    async calculateFare() {
        const startPoint = this.startPointInput.value.trim();
        const endPoint = this.endPointInput.value.trim();
        
        if (!startPoint || !endPoint) {
            this.showError('Пожалуйста, введите начальную и конечную точки');
            return;
        }
        
        this.hideError();
        this.hideResults();
        this.showLoading();
        
        try {
            const result = await this.getRouteInfo(startPoint, endPoint);
            this.displayResults(result);
        } catch (error) {
            this.showError('Не удалось рассчитать маршрут. Пожалуйста, проверьте адреса и попробуйте снова.');
        } finally {
            this.hideLoading();
        }
    }
    
    async getRouteInfo(start, end) {
        // Имитация запроса к API для получения информации о маршруте
        // В реальном приложении здесь был бы запрос к Google Maps API или подобному сервису
        
        // Для демонстрации используем симуляцию
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                // Простая симуляция расстояния на основе длины адресов
                const distance = this.simulateDistance(start, end);
                const duration = this.simulateDuration(distance);
                const fare = this.calculateFareFromDistance(distance, duration);
                
                if (distance > 0) {
                    resolve({
                        distance: distance,
                        duration: duration,
                        fare: fare
                    });
                } else {
                    reject(new Error('Невозможно построить маршрут'));
                }
            }, 1500); // Имитация задержки сети
        });
    }
    
    simulateDistance(start, end) {
        // Простая эвристика для симуляции расстояния
        const baseDistance = Math.abs(start.length - end.length) * 0.5;
        const randomFactor = Math.random() * 10 + 2;
        return Math.max(1, baseDistance + randomFactor);
    }
    
    simulateDuration(distance) {
        // Средняя скорость в городе ~30 км/ч
        const averageSpeed = 30; // км/ч
        const hours = distance / averageSpeed;
        const minutes = Math.round(hours * 60);
        return minutes;
    }
    
    calculateFareFromDistance(distance, duration) {
        // Расчет стоимости по формуле: базовая стоимость + стоимость за км + стоимость за время
        let fare = this.baseFare + (distance * this.costPerKm) + (duration * this.costPerMinute);
        
        // Применяем минимальную стоимость
        fare = Math.max(fare, this.minFare);
        
        // Добавляем небольшой случайный фактор для реалистичности
        fare *= (0.9 + Math.random() * 0.2);
        
        return Math.round(fare * 100) / 100;
    }
    
    displayResults(result) {
        this.distanceElement.textContent = `${result.distance.toFixed(1)} км`;
        this.fareElement.textContent = `${result.fare.toFixed(2)} ₽`;
        this.durationElement.textContent = `${result.duration} мин`;
        
        this.resultsContainer.style.display = 'block';
        
        // Плавная анимация появления результатов
        this.resultsContainer.style.opacity = '0';
        this.resultsContainer.style.transform = 'translateY(20px)';
        
        setTimeout(() => {
            this.resultsContainer.style.transition = 'all 0.3s ease';
            this.resultsContainer.style.opacity = '1';
            this.resultsContainer.style.transform = 'translateY(0)';
        }, 100);
    }
    
    showLoading() {
        this.loadingContainer.style.display = 'block';
    }
    
    hideLoading() {
        this.loadingContainer.style.display = 'none';
    }
    
    showError(message) {
        this.errorContainer.textContent = message;
        this.errorContainer.style.display = 'block';
    }
    
    hideError() {
        this.errorContainer.style.display = 'none';
    }
    
    hideResults() {
        this.resultsContainer.style.display = 'none';
    }
}

// Инициализация приложения при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    new UberFareEstimator();
});

// Добавляем автозаполнение адресов (опционально)
function setupAutocomplete() {
    const inputs = document.querySelectorAll('input[type="text"]');
    
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            const value = e.target.value;
            if (value.length > 2) {
                // Здесь можно добавить логику для автозаполнения
                // Например, интеграция с Google Places API
            }
        });
    });
}

// Расширяем функциональность для сохранения истории запросов
class FareHistory {
    constructor() {
        this.history = this.loadHistory();
    }
    
    loadHistory() {
        const saved = localStorage.getItem('uberFareHistory');
        return saved ? JSON.parse(saved) : [];
    }
    
    saveHistory() {
        localStorage.setItem('uberFareHistory', JSON.stringify(this.history));
    }
    
    addToHistory(start, end, result) {
        const entry = {
            start: start,
            end: end,
            distance: result.distance,
            fare: result.fare,
            duration: result.duration,
            timestamp: new Date().toISOString()
        };
        
        this.history.unshift(entry);
        if (this.history.length > 10) {
            this.history = this.history.slice(0, 10);
        }
        
        this.saveHistory();
    }
    
    getHistory() {
        return this.history;
    }
}