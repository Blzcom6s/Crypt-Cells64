# CRYPT CELLS 64 — Mini Platform Adventure (Java + Spring Boot)

Jogo 2D de plataforma e ação em estilo **64-bit**, inspirado em **Dead Cells** e nos clássicos de plataforma estilo **Mario**, construído com **Java 17 + Spring Boot 3.2.5 + Spring Data JPA (H2)** no backend e **HTML5 Canvas + PWA + Web Device APIs** no frontend para jogar diretamente no celular ou PC.

## Recursos do Equipamento Implementados

| Recurso | API / Tecnologia | Uso na Jogabilidade |
| :--- | :--- | :--- |
| **Giroscópio** | `DeviceOrientationEvent` e `DeviceMotionEvent` | Incline o celular para controlar o personagem horizontalmente e sacuda rapidamente para executar o **Dodge Roll**. |
| **Câmera** | `navigator.mediaDevices.getUserMedia({ video })` | Captura foto real e aplica filtro **pixel-art 64-bit** como retrato do Prisioneiro no HUD e na Tela de Morte (salvo no banco Spring Boot). Também mede a luminosidade ambiente para bônus furtivo de crítico em locais escuros. |
| **Microfone** | `getUserMedia({ audio })` + `Web Audio AnalyserNode` | **Grito de Guerra**: falar alto ou assoprar no microfone libera uma onda de choque que causa dano e atordoa inimigos próximos. |
| **GPS** | `navigator.geolocation` + `/api/biome` | Coleta latitude/longitude reais e calcula um **Bioma Dinâmico** com buffs (Dano, Crítico, Velocidade ou XP) integrado ao clima em tempo real. |
| **Internet** | REST API Spring Boot + Open-Meteo API + Fila Offline | Sincroniza perfil, nível, estatísticas, avatar e Ranking Global em tempo real. Caso a conexão caia, armazena as runs em fila local e sincroniza ao reconectar. |

## Recursos do Jogo

- **3 Fases com Dificuldade Progressiva**:
  1. *Celas dos Condenados* (Zumbis, Arqueiros, Espinhos, Plataforma móvel)
  2. *Esgotos Tóxicos* (Ratos Mutantes, Morcegos, Ácido, Cavaleiro Sombrio)
  3. *Torre do Relógio Carmesim* (Plataformas verticais/horizontais + **Boss Guardião da Cripta**)
- **Visual e Áudio 64-bit**: Texturas procedurais de pedra/runas, paralaxe em camadas, tochas dinâmicas, cachecol animado, síntese sonora e trilha gótica via Web Audio API.
- **Progressão Exponencial de Níveis**: Fórmula `XP = round(100 * nivel^1.65)` — quanto maior o nível, mais XP é exigido. Cada nível aumenta HP Máximo, Ataque, Crítico, Velocidade e muda a cor da chama do personagem.
- **Telas Completas**: Menu Inicial, Sensores & Câmera, Configurações, Estatísticas & Ranking Global, Pausa, Tela de Morte estilo *Dead Cells*, Tela de Vitória e Botão Sair.

## Endpoints REST (Spring Boot)

- `GET /api/health` — Status e latência do servidor
- `GET /api/player/{username}` — Carrega ou cria perfil + atributos RPG
- `PUT /api/player/{username}/settings` — Persiste configurações, avatar Base64 e bioma
- `POST /api/runs` — Registra partida, calcula XP progressivo e level-up
- `GET /api/stats/{username}` — Estatísticas completas e histórico recente
- `GET /api/leaderboard` — Top 10 Ranking Global
- `GET /api/biome?lat={lat}&lon={lon}` — Calcula bioma GPS + clima real via Open-Meteo
- Console H2: `/h2-console` (JDBC URL: `jdbc:h2:file:./data/cryptcellsdb`, User: `sa`, Password vazio)

## Como Rodar Localmente (Java 17 + Maven)

```bash
mvn spring-boot:run
```

Acesse no PC: `http://localhost:8080`

## Como Jogar no Celular (com Câmera, Microfone, Giroscópio e GPS)

Entre pelo link: 'https://crypt-cells64.onrender.com/'