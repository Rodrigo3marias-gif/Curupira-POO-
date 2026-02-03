// ======================
// CONFIG
// ======================
const CONFIG = {
    SIZE: 800,
    PLAYER: 60,
    NPC: 60,
    COIN: 40,
    SPEED: 5,
    INTERACT_DIST: 80,
    MAPS: {
        1: "url('image/map.png')",
        2: "url('image/map2.png')",
        3: "url('image/map3.png')"
    }
};

// ======================
// BASE ENTITY
// ======================
class Entity {
    constructor(x, y, size, type) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.type = type;
        this.el = null;
    }

    render(parent) {
        if (!this.el) {
            this.el = document.createElement("div");
            this.el.style.position = "absolute";
            parent.appendChild(this.el);
        }
        this.update();
    }

    update() {
        this.el.style.left = this.x + "px";
        this.el.style.top = this.y + "px";
    }

    hide() { this.el.style.display = "none"; }
    show() { this.el.style.display = "block"; }

    collide(other) {
        return (
            this.x < other.x + other.size &&
            this.x + this.size > other.x &&
            this.y < other.y + other.size &&
            this.y + this.size > other.y
        );
    }
}

// ======================
// PLAYER
// ======================
class Player extends Entity {
    constructor(x, y) {
        super(x, y, CONFIG.PLAYER, "player");
        this.dir = "down";
        this.moving = false;
    }

    render(parent) {
        super.render(parent);
        this.el.id = "player";
        this.updateSprite();
    }
    
    move(keys) {
    this.moving = false;

    if (keys.has("w")) this.y -= CONFIG.SPEED, this.dir = "up";
    if (keys.has("s")) this.y += CONFIG.SPEED, this.dir = "down";
    if (keys.has("a")) this.x -= CONFIG.SPEED, this.dir = "left";
    if (keys.has("d")) this.x += CONFIG.SPEED, this.dir = "right";

    const movingKeys = ["w", "a", "s", "d"];
    this.moving = movingKeys.some(k => keys.has(k));
    this.updateSprite();

    const saida = this.limit();
    this.update();

    return saida;
}


    updateSprite() {
        this.el.className = `${this.moving ? "walk" : "idle"}-${this.dir}`;
    }
    
    limit() {
    const out = {
        left: this.x < 0,
        right: this.x > CONFIG.SIZE - this.size
    };

    this.x = Math.max(0, Math.min(this.x, CONFIG.SIZE - this.size));
    this.y = Math.max(0, Math.min(this.y, CONFIG.SIZE - this.size));

    return out;
}}


// ======================
// NPC
// ======================
class NPC extends Entity {
    constructor(x, y, onInteract) {
        super(x, y, CONFIG.NPC, "npc");
        this.active = false;
        this.onInteract = onInteract;
    }

    render(parent) {
        super.render(parent);
        this.el.id = "npc";
        this.hide();
    }

    activate() {
        this.active = true;
        this.show();
    }

    deactivate() {
        this.active = false;
        this.hide();
    }

    canInteract(player) {
        if (!this.active) return false;
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        return Math.hypot(dx, dy) <= CONFIG.INTERACT_DIST;
    }
}


// ======================
// COIN
// ======================
class Coin extends Entity {
    constructor(x, y, data) {
        super(x, y, CONFIG.COIN, "coin");
        this.data = data;
        this.collected = false;
    }

    render(parent) {
        super.render(parent);
        this.el.className = "coin";
        this.hide();
    }
}

// ======================
// MAP
// ======================
class GameMap {
    constructor(id, bg) {
        this.id = id;
        this.bg = bg;
        this.entities = [];
    }

    add(entity) {
        this.entities.push(entity);
    }

    activate(container, missionStarted) {
        container.style.backgroundImage = this.bg;

        this.entities.forEach(e => {
            if (e.type === "npc") e.activate();
            if (e.type === "coin" && missionStarted && !e.collected) e.show();
            if (e.type === "coin" && !missionStarted) e.hide();
        });
    }

    deactivate() {
        this.entities.forEach(e => e.hide());
    }

    getNPC(player) {
        return this.entities.find(e => e.type === "npc" && e.canInteract(player));
    }
}

// ======================
// GAME
// ======================
class Game {
    constructor() {
        this.el = document.getElementById("game");
        this.player = new Player(370, 270);
        this.npc = new NPC(370, 270, () => this.tryInteract());

        this.maps = new Map();
        this.mapId = 1;

        this.mission = { started: false, completed: false };
        this.keys = new Set();

        this.totalCoins = 10;
        this.collectedCoins = 0;


        this.dialogue = {
            active: false,
            index: 0,
            lines: [
                "Capivara: Curupira!",
                "Capivara: Eu acabei perdendo as mudas que iriamos usar!",
                 "Capivara: Acabei me atrapalhando e deixando elas espalhadas pela floresta.",
                 "Capivara: Poderia recuperá-los para mim?"
    ]

    
};

this.curiosities = [
    "A Samanea saman, conhecida como 'Árvore da Chuva', fecha suas folhas à noite para conservar umidade. Sua copa pode chegar a 50 metros de diâmetro!" ,
    "Os beija-flores são os únicos pássaros que podem voar para trás. Seus corações batem até 1.200 vezes por minuto durante o voo!",
    "Algumas espécies de bambu podem crescer até 91 cm em um único dia, tornando-se uma das plantas que mais cresce no mundo!",
    "Os sapos flecha venenosa têm cores vibrantes como aviso. Sua toxina é tão potente que poderia matar 10 humanos adultos!",
    "A Vitória-régia tem folhas que podem suportar até 40 kg! Suas flores mudam de cor: brancas à noite e rosa durante o dia.",
    "As borboletas monarcas migram até 4.000 km. Elas usam o sol como bússola e têm uma 'memória' genética do caminho!",
    "A seringueira produz látex, que é uma defesa contra insetos. Uma única árvore pode produzir látex por mais de 30 anos!",
    "Araras azuis podem viver mais de 50 anos e formam casais para a vida toda. Elas se comunicam através de vocalizações complexas!",
    "O jequitibá-rosa pode viver mais de 3.000 anos e atingir 50 metros de altura. É uma das árvores mais longevas do Brasil!",
    "O mico-leão-dourado vive em grupos familiares e ajuda na dispersão de sementes. Está ameaçado de extinção, com apenas 2.500 indivíduos na natureza!",
    "Existem mais de 35.000 espécies de orquídeas! Algumas florescem apenas uma vez por ano e podem durar meses.",
    "Corujas podem girar a cabeça 270 graus! Elas têm ouvidos assimétricos que ajudam na localização exata das presas no escuro."
];

this.curiosityIndex = 0;
this.curiosityActive = false;



        this.init();
    }

    updateCoinCounter() {
    const counter = document.getElementById("coinCounter");
    if (counter) {
        counter.textContent = `🌱 Mudas: ${this.collectedCoins} / ${this.totalCoins}`;
    }
}
onMissionComplete() {
    this.mission.completed = true;

    this.dialogue.lines = [
        "Capivara: Você conseguiu!",
        "Capivara: Todas as mudas foram recuperadas!",
        "Capivara: A floresta agradece sua ajuda, Curupira."
    ];
}

showCuriosity() {
    if (this.curiosityIndex >= this.curiosities.length) return;

    const box = document.getElementById("curiosityBox");
    const text = document.getElementById("curiosityText");
    const progress = document.getElementById("curiosityProgress");

    text.textContent = this.curiosities[this.curiosityIndex];
    progress.textContent = `Curiosidade ${this.curiosityIndex + 1} de ${this.curiosities.length}`;

    box.style.display = "block";

    this.curiosityActive = true;
    this.curiosityIndex++;
}

closeCuriosity() {
    const box = document.getElementById("curiosityBox");

    box.style.display = "none";
    this.curiosityActive = false;

    // 👉 se terminou de coletar tudo, finaliza missão
    if (this.collectedCoins === this.totalCoins) {
        this.onMissionComplete();
    }
}

checkCoinCollision() {
    const map = this.maps.get(this.mapId);
    if (!map || !this.mission.started || this.curiosityActive) return;

    map.entities.forEach(entity => {
        if (entity.type === "coin" && !entity.collected) {
            if (this.player.collide(entity)) {
                entity.collected = true;
                entity.hide();

                this.collectedCoins++;
                this.updateCoinCounter();

                this.showCuriosity();
            }
        }
    });
}




    init() {
        this.createMaps();
        this.player.render(this.el);
        this.npc.render(this.el);

        document.addEventListener("keydown", e => this.keyDown(e));
        document.addEventListener("keyup", e => this.keyUp(e));

        this.loadMap(1);
        this.loop();
    }
    
tryInteract() {
    const map = this.maps.get(this.mapId);
    if (!map) return;

    const npc = map.getNPC(this.player);
    if (!npc) return;

    // diálogo inicial
    if (!this.mission.started) {
        this.startDialogue();
        return;
    }

    // diálogo final (missão concluída)
    if (this.mission.completed && !this.dialogue.active) {
        this.startDialogue();
    }
}

nextDialogue() {
    const text = document.getElementById("dialogueText");
    this.dialogue.index++;

    if (this.dialogue.index < this.dialogue.lines.length) {
        text.textContent = this.dialogue.lines[this.dialogue.index];
    } else {
        this.endDialogue();
    }
}

endDialogue() {
    this.dialogue.active = false;
    this.mission.started = true;

    document.getElementById("dialogueBox").style.display = "none";

    // força reaplicar regras do mapa atual
    const map = this.maps.get(this.mapId);
    if (map) map.activate(this.el, true);
}



startDialogue() {
this.dialogue.active = true;
this.dialogue.index = 0;


const box = document.getElementById("dialogueBox");
const text = document.getElementById("dialogueText");


box.style.display = "block";
text.textContent = this.dialogue.lines[0];
}

createMaps() {
    // MAPA 1
    const m1 = new GameMap(1, CONFIG.MAPS[1]);
    [
        { x: 150, y: 150 },
        { x: 600, y: 200 },
        { x: 300, y: 500 }
    ].forEach(p => {
        const coin = new Coin(p.x, p.y);
        coin.render(this.el);
        m1.add(coin);
    });
    this.maps.set(1, m1);

    // MAPA 2 (NPC + moedas)
    const m2 = new GameMap(2, CONFIG.MAPS[2]);
    m2.add(this.npc);

    [
        { x: 100, y: 100 },
        { x: 650, y: 150 },
        { x: 200, y: 450 },
        { x: 500, y: 600 }
    ].forEach(p => {
        const coin = new Coin(p.x, p.y);
        coin.render(this.el);
        m2.add(coin);
    });
    this.maps.set(2, m2);

    // MAPA 3
    const m3 = new GameMap(3, CONFIG.MAPS[3]);
    [
        { x: 200, y: 200 },
        { x: 550, y: 400 },
        { x: 350, y: 650 }
    ].forEach(p => {
        const coin = new Coin(p.x, p.y);
        coin.render(this.el);
        m3.add(coin);
    });
    this.maps.set(3, m3);
}



    loadMap(id) {
        this.maps.get(this.mapId)?.deactivate();
        this.mapId = id;
        this.maps.get(id)?.activate(this.el, this.mission.started);
    }

keyDown(e) {
    if (e.code === "Space") {
        e.preventDefault();

        // 1️⃣ Curiosidade tem prioridade máxima
        if (this.curiosityActive) {
            this.closeCuriosity();
            return;
        }

        // 2️⃣ Diálogo
        if (this.dialogue.active) {
            this.nextDialogue();
            return;
        }

        // 3️⃣ Interação normal
        this.tryInteract();
        return;
    }

    const key = e.key.toLowerCase();
    if (["w", "a", "s", "d"].includes(key)) {
        this.keys.add(key);
    }
}


    keyUp(e) {
        this.keys.delete(e.key.toLowerCase());
    }

   loop() {
    requestAnimationFrame(() => this.loop());

    if (this.dialogue.active || this.curiosityActive) return;

    const saida = this.player.move(this.keys);
    this.handleMapTransition(saida);
    this.checkCoinCollision();
}



handleMapTransition(out) {
    if (!out) return;

    if (out.right) {
        if (this.mapId === 1) this.changeMap(2, "right");
        else if (this.mapId === 2) this.changeMap(3, "right");
    }

    if (out.left) {
        if (this.mapId === 2) this.changeMap(1, "left");
        else if (this.mapId === 3) this.changeMap(2, "left");
    }
}


changeMap(id, direction) {
    this.maps.get(this.mapId)?.deactivate();

    this.mapId = id;

    if (direction === "right") {
        // entrou pela esquerda
        this.player.x = 10;
    }

    if (direction === "left") {
        // entrou pela direita
        this.player.x = CONFIG.SIZE - this.player.size - 10;
    }

    this.maps.get(id)?.activate(this.el, this.mission.started);
}


}

// ======================
window.onload = () => new Game();