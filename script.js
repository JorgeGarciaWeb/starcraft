const $ = id => document.getElementById(id);

const SR = window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let rec = null;
let enabled = false;
let busy = false;
let counter = 0;
let pendingUnit = null;
let restartTimer;

const units = [
    {
        command: /\bfanaticos?\b/,
        audio: [
            new Audio('./sounds/zealot/zealot.mp3'),
            new Audio('./sounds/zealot/zealot_yes.mp3')
        ],
    },
    {
        command: /\b(?:acechadores?|stalkers?)\b/,
        audio: new Audio('./sounds/stalker/stalker.mp3'),
    },
    {
        command: /\b(?:templarios?|high templars?)\b/,
        audio: new Audio('./sounds/highTemplar/highTemplar.mp3'),
    }
];

units.forEach(unit => {
    unit.audio.preload = 'auto';
});

const status = text => {
    $('status').textContent = text;
};

function restart() {
    clearTimeout(restartTimer);

    if (enabled && !busy) {
        restartTimer = setTimeout(listen, 500);
    }
}

function listen() {
    if (!enabled || busy || rec) return;

    const recognition = new SR();

    rec = recognition;

    recognition.lang = 'es-ES';
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
        status('Escuchando órdenes… (' + counter + ')');
    };

    recognition.onresult = e => {
        if (!enabled || busy || pendingUnit) return;

        for (let i = e.resultIndex; i < e.results.length; i++) {

            const text = e.results[i][0].transcript
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');

            $('heard').textContent = 'Detectado: ' + text;

            const unit = units.find(unit =>
                unit.command.test(text)
            );

            if (unit) {
                counter++;
                pendingUnit = unit;

                status('Orden reconocida (' + counter + ')');

                recognition.stop();
                break;
            }
        }
    };

    recognition.onend = () => {
        rec = null;

        if (!enabled) return;

        if (pendingUnit) {
            const unit = pendingUnit;
            pendingUnit = null;

            play(unit);
        } else {
            restart();
        }
    };

    recognition.onerror = e => {
        if (e.error !== 'aborted' &&
            e.error !== 'no-speech') {

            enabled = false;
            pendingUnit = null;
            status('Error de micrófono: ' + e.error);
        }
    };

    try {
        recognition.start();
    } catch (error) {
        rec = null;
        enabled = false;
        status('Error al iniciar: ' + error.message);
    }
}

async function play(unit) {
    if (busy) return;

    busy = true;

    status(unit.message);

    const audios = Array.isArray(unit.audio)
        ? unit.audio
        : [unit.audio];

    const randomIndex = Math.floor(Math.random() * audios.length);
    const audio = audios[randomIndex];

    const done = () => {
        audio.onended = null;
        audio.onerror = null;

        busy = false;

        if (enabled) {
            restart();
        } else {
            status('Sistema en espera');
        }
    };

    audio.onended = done;

    audio.onerror = () => {
        done();
        status('Error al cargar el audio');
    };

    try {
        audio.currentTime = 0;
        await audio.play();
    } catch (error) {
        done();
        status('Error de audio: ' + error.message);
    }
}

// Prueba manual
$('test').onclick = () => {
    if (!enabled) {
        play(units[0]);
    }
};

// Detener
$('stop').onclick = () => {
    enabled = false;
    pendingUnit = null;

    clearTimeout(restartTimer);

    if (rec) {
        rec.abort();
    }

    units.forEach(unit => {
        unit.audio.pause();
        unit.audio.onended = null;
        unit.audio.onerror = null;
    });

    busy = false;

    status('Sistema en espera');
};

// Activar
$('start').onclick = async () => {
    if (!SR) {
        status('Navegador no compatible');
        return;
    }

    if (enabled || busy) return;

    busy = true;

    // Desbloquear los audios antes de abrir el micrófono
    await Promise.allSettled(
        units.map(async unit => {
            await unit.audio.play();
            unit.audio.pause();
            unit.audio.currentTime = 0;
        })
    );

    busy = false;
    enabled = true;

    listen();
};