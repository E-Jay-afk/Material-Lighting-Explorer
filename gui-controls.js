
export function setupGuiPanel(gui) {
    const panel = gui.domElement;

    // Keep the panel above the 3D scene.
    panel.classList.add('mobile-gui-panel');

    // Create a dedicated drag handle.
    const handle = document.createElement('div');
    handle.className = 'gui-drag-handle';

    const handleLabel = document.createElement('span');
    handleLabel.textContent = 'MOVE CONTROLS';
    handle.appendChild(handleLabel);

    // Collapse / expand button.
    const collapseButton = document.createElement('button');
    collapseButton.type = 'button';
    collapseButton.textContent = '−';
    collapseButton.title = 'Collapse or expand controls';
    collapseButton.setAttribute('aria-label', 'Collapse or expand controls');

    handle.appendChild(collapseButton);

    // Docking button.
    const dockButton = document.createElement('button');
    dockButton.type = 'button';
    dockButton.textContent = '⇄';
    dockButton.title = 'Change panel position';
    dockButton.setAttribute('aria-label', 'Change panel position');

    handle.appendChild(dockButton);

    panel.prepend(handle);

    // Collapse and expand.
    let isCollapsed = false;

    collapseButton.addEventListener('click', (event) => {
        event.stopPropagation();

        isCollapsed = !isCollapsed;

        if (isCollapsed) {
            gui.close();
            collapseButton.textContent = '+';
        } else {
            gui.open();
            collapseButton.textContent = '−';
        }
    });

    // Dock the panel around the screen.
    const dockPositions = ['right', 'left', 'bottom'];
    let dockIndex = 0;

    function applyDock(position) {
        panel.classList.remove(
            'dock-left',
            'dock-right',
            'dock-bottom',
            'is-dragged'
        );

        panel.classList.add(`dock-${position}`);

        if (position === 'right') {
            panel.style.left = 'auto';
            panel.style.right = '12px';
            panel.style.top = '12px';
            panel.style.bottom = 'auto';
        }

        if (position === 'left') {
            panel.style.left = '12px';
            panel.style.right = 'auto';
            panel.style.top = '12px';
            panel.style.bottom = 'auto';
        }

        if (position === 'bottom') {
            panel.style.left = '12px';
            panel.style.right = '12px';
            panel.style.top = 'auto';
            panel.style.bottom = '12px';
        }
    }

    dockButton.addEventListener('click', (event) => {
        event.stopPropagation();

        dockIndex = (dockIndex + 1) % dockPositions.length;
        applyDock(dockPositions[dockIndex]);
    });

    // Drag the panel using the dedicated handle.
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let panelX = 0;
    let panelY = 0;

    handle.addEventListener('pointerdown', (event) => {
        if (event.target === collapseButton || event.target === dockButton) {
            return;
        }

        dragging = true;

        const rect = panel.getBoundingClientRect();

        startX = event.clientX;
        startY = event.clientY;
        panelX = rect.left;
        panelY = rect.top;

        panel.classList.add('is-dragged');

        handle.setPointerCapture(event.pointerId);
    });

    handle.addEventListener('pointermove', (event) => {
        if (!dragging) return;

        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        const maxX = window.innerWidth - panel.offsetWidth;
        const maxY = window.innerHeight - 60;

        const newX = Math.max(0, Math.min(panelX + dx, maxX));
        const newY = Math.max(0, Math.min(panelY + dy, maxY));

        panel.style.left = `${newX}px`;
        panel.style.top = `${newY}px`;
        panel.style.right = 'auto';
        panel.style.bottom = 'auto';
    });

    function stopDragging() {
        dragging = false;
    }

    handle.addEventListener('pointerup', stopDragging);
    handle.addEventListener('pointercancel', stopDragging);

    // Start docked on the right.
    applyDock('right');

    // Keep the panel within the screen after resizing.
    window.addEventListener('resize', () => {
        if (panel.classList.contains('is-dragged')) {
            const rect = panel.getBoundingClientRect();

            panel.style.left = `${Math.max(
                0,
                Math.min(rect.left, window.innerWidth - panel.offsetWidth)
            )}px`;

            panel.style.top = `${Math.max(
                0,
                Math.min(rect.top, window.innerHeight - 60)
            )}px`;
        }
    });
}
