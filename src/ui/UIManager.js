export class UIManager {
    constructor(particleSystem) {
        this.particleSystem = particleSystem;
        this.initTemplates();
        this.initColorPicker();
        this.initSizeSlider();
    }

    initTemplates() {
        const templatesContainer = document.getElementById('templates');
        const shapes = [
            { id: 'sphere', label: 'Sphere' },
            { id: 'heart', label: 'Heart' },
            { id: 'flower', label: 'Flower' },
            { id: 'saturn', label: 'Saturn' },
            { id: 'buddha', label: 'Buddha' }, // Mapped to rough shape
            { id: 'fireworks', label: 'Fireworks' },
            { id: 'cube', label: 'Cube' },
            { id: 'pyramid', label: 'Pyramid' },
            { id: 'dna', label: 'DNA' }
        ];

        shapes.forEach(shape => {
            const btn = document.createElement('button');
            btn.textContent = shape.label;
            btn.addEventListener('click', () => {
                this.particleSystem.setShape(shape.id);
            });
            templatesContainer.appendChild(btn);
        });
    }

    initColorPicker() {
        const container = document.getElementById('color-picker-container');
        const input = document.createElement('input');
        input.type = 'color';
        input.value = '#00ffff';
        input.style.width = '50px';
        input.style.height = '50px';
        input.style.border = 'none';
        input.style.cursor = 'pointer';
        input.style.background = 'transparent';

        input.addEventListener('input', (e) => {
            this.particleSystem.setColor(e.target.value);
        });

        container.appendChild(input);
    }

    initSizeSlider() {
        const container = document.getElementById('color-picker-container'); // Reuse container for simplicity

        const label = document.createElement('label');
        label.textContent = 'Size: ';
        label.style.marginLeft = '10px';
        label.style.color = 'white';

        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0.01';
        slider.max = '0.5';
        slider.step = '0.01';
        slider.value = '0.15'; // Default size

        slider.addEventListener('input', (e) => {
            this.particleSystem.setSize(e.target.value);
        });

        container.appendChild(label);
        container.appendChild(slider);
    }

}
