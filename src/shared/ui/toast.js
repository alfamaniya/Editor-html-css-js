(function(global) {
    'use strict';

    function create(options) {
        const toast = options.element;
        const document = options.document;
        const setTimer = options.setTimeout || setTimeout;
        const clearTimer = options.clearTimeout || clearTimeout;
        let timer = null;

        function show(messageText, type, actionLabel, onAction) {
            if (!toast) return false;
            toast.replaceChildren();

            const message = document.createElement('span');
            message.textContent = messageText;
            toast.appendChild(message);

            if (actionLabel && typeof onAction === 'function') {
                const action = document.createElement('button');
                action.type = 'button';
                action.className = 'toast-action';
                action.textContent = actionLabel;
                action.addEventListener('click', function() {
                    clearTimer(timer);
                    toast.className = 'toast';
                    onAction();
                }, { once: true });
                toast.appendChild(action);
            }

            toast.className = 'toast show ' + (type || '');
            clearTimer(timer);
            timer = setTimer(function() {
                toast.className = 'toast ' + (type || '');
            }, actionLabel ? 6000 : 2500);
            return true;
        }

        return Object.freeze({ show: show });
    }

    global.EditorToast = Object.freeze({ create: create });
})(window);
