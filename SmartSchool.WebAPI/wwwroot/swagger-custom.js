// Aguarda o Swagger carregar e força a reordenação na tela
const checkSwagger = setInterval(() => {
    const ui = window.ui;
    if (ui) {
        clearInterval(checkSwagger);
        const configs = ui.getConfigs();
        configs.operationsSorter = (a, b) => {
            const ordem = { 'get': 1, 'post': 2, 'put': 3, 'patch': 4, 'delete': 5 };
            const metodoA = ordem[a.get('method')] || 6;
            const metodoB = ordem[b.get('method')] || 6;
            if (metodoA !== metodoB) return metodoA - metodoB;
            return a.get('path').localeCompare(b.get('path'));
        };
        // Força a interface a redesenhar com a nova ordem
        ui.specActions.updateJsonSpec(ui.specSelectors.specJson().toJS());
    }
}, 200);
