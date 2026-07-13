'use client'
import { useEffect, useRef, useState } from "react"

const CORES_TIPOS = {
    normal: "#A8A878",
    fire: "#F08030",
    water: "#6890F0",
    electric: "#F8D030",
    grass: "#78C850",
    ice: "#98D8D8",
    fighting: "#C03028",
    poison: "#A040A0",
    ground: "#E0C068",
    flying: "#A890F0",
    psychic: "#F85888",
    bug: "#A8B820",
    rock: "#B8A038",
    ghost: "#705898",
    dragon: "#7038F8",
    dark: "#705848",
    steel: "#B8B8D0",
    fairy: "#EE99AC"
}

const LIMITE_EQUIPE = 6

export default function PaginaApi() {

    const pokemon = useRef(null);
    const [pokemonEncontrado, setPokemonEncontrado] = useState(null);
    const [listaPokemon, setListaPokemon] = useState([]);
    const [escondeLista, setEscondeLista] = useState(false);

    const [todosPokemons, setTodosPokemons] = useState([]);
    const [sugestoes, setSugestoes] = useState([]);
    const [mostrarSugestoes, setMostrarSugestoes] = useState(false);
    const [carregando, setCarregando] = useState(false);

    // Carrega a lista completa de Pokémons (nome + numero) uma única vez
    useEffect(() => {
        async function carregarListaCompleta() {
            try {
                const resposta = await fetch("https://pokeapi.co/api/v2/pokemon?limit=2000");
                const corpo = await resposta.json();
                const lista = corpo.results.map((p) => {
                    const partes = p.url.split("/").filter(Boolean);
                    const id = partes[partes.length - 1];
                    return { name: p.name, id };
                });
                setTodosPokemons(lista);
            } catch (erro) {
                console.error("Erro ao carregar lista de Pokémons:", erro);
            }
        }
        carregarListaCompleta();
    }, []);

    function handleInputChange(e) {
        const valor = e.target.value.toLowerCase().trim();

        if (valor === "") {
            setSugestoes([]);
            setMostrarSugestoes(false);
            return;
        }

        const filtrados = todosPokemons
            .filter((p) => p.name.startsWith(valor) || p.id === valor)
            .slice(0, 8);

        setSugestoes(filtrados);
        setMostrarSugestoes(filtrados.length > 0);
    }

    function selecionarSugestao(nome) {
        pokemon.current.value = nome;
        setMostrarSugestoes(false);
        consultarPokemon(nome);
    }

    async function consultarPokemon(valorForcado) {

        let pokemonDigitado = valorForcado || pokemon.current.value;

        if (pokemonDigitado != "") {

            setMostrarSugestoes(false);
            setCarregando(true);

            let url = `https://pokeapi.co/api/v2/pokemon/${pokemonDigitado.toLowerCase().trim()}`;
            const resposta = await fetch(url);

            if (!resposta.ok) {
                alert(`Pokemon "${pokemonDigitado}" não encontrado!`);
                setCarregando(false);
                return;
            }

            const corpo = await resposta.json();
            setPokemonEncontrado(corpo);
            setCarregando(false);
        }
        else {
            alert("Digite um Pokemon!");
        }
    }

    function adicionarAoTime() {
        if (!pokemonEncontrado) return;

        if (listaPokemon.length >= LIMITE_EQUIPE) {
            alert(`Sua equipe já está cheia (${LIMITE_EQUIPE}/${LIMITE_EQUIPE})! Remova um Pokémon antes de capturar outro.`);
            return;
        }

        setListaPokemon([...listaPokemon, {
            uid: Date.now(),
            id: pokemonEncontrado.id,
            nome: pokemonEncontrado.name,
            imagem: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonEncontrado.id}.png`,
            tipo: pokemonEncontrado.types[0].type.name,
            tipo2: pokemonEncontrado.types[1] && pokemonEncontrado.types[1].type.name
        }]);

        setPokemonEncontrado(null);
        pokemon.current.value = "";
    }

    function descartarPokemon() {
        setPokemonEncontrado(null);
        pokemon.current.value = "";
    }

    function excluir(uid) {
        setListaPokemon(listaPokemon.filter(x => x.uid !== uid));
    }

    useEffect(() => {
        console.log(listaPokemon);
    }, [listaPokemon]);

    const slotsVazios = LIMITE_EQUIPE - listaPokemon.length;

    return (
        <div className="pagina">
            <div className="pokedex-container">
                <div className="pokedex">

                    <div className="pokedex-topo">
                        <div className="lente">
                            <div className="lente-brilho"></div>
                        </div>
                        <div className="luzes">
                            <span className="luz vermelha"></span>
                            <span className="luz amarela"></span>
                            <span className="luz verde"></span>
                        </div>
                    </div>

                    <h1 className="titulo">📟 Pokédex</h1>

                    <div className="tela">
                        <div className="busca-wrapper">
                            <div className="busca">
                                <input
                                    ref={pokemon}
                                    type="text"
                                    placeholder="Digite o Nome ou Numero da Pokedex..."
                                    onChange={handleInputChange}
                                    onFocus={handleInputChange}
                                    onKeyDown={(e) => { if (e.key === "Enter") consultarPokemon(); }}
                                    autoComplete="off"
                                />
                                <button onClick={() => consultarPokemon()} disabled={carregando}>
                                    {carregando ? "Buscando..." : "Buscar"}
                                </button>
                            </div>

                            {mostrarSugestoes && (
                                <ul className="sugestoes-lista">
                                    {sugestoes.map((s) => (
                                        <li
                                            key={s.id}
                                            className="sugestao-item"
                                            onMouseDown={() => selecionarSugestao(s.name)}
                                        >
                                            <span className="sugestao-numero">#{s.id}</span>
                                            <span className="sugestao-nome">{s.name}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        {pokemonEncontrado && (
                            <div className="pokemon-card">
                                <h2>
                                    #{pokemonEncontrado.id} - {pokemonEncontrado.name}
                                </h2>

                                <img
                                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemonEncontrado.id}.png`}
                                    alt={pokemonEncontrado.name}
                                />

                                <div className="tipos">
                                    {pokemonEncontrado.types.map((tipo, index) => (
                                        <span
                                            key={index}
                                            className="tipo"
                                            style={{ background: CORES_TIPOS[tipo.type.name] || "#777" }}
                                        >
                                            {tipo.type.name}
                                        </span>
                                    ))}
                                </div>

                                <div className="pokemon-card-botoes">
                                    <button className="btn-adicionar" onClick={adicionarAoTime}>
                                        ✅ Adicionar ao Time
                                    </button>
                                    <button className="btn-descartar" onClick={descartarPokemon}>
                                        ❌ Descartar
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Caixa de equipe, separada da Pokédex, estilo "party box" dos jogos */}
            <div className="equipe-box">
                <div className="equipe-header">
                    <h2>Sua Equipe ({listaPokemon.length}/{LIMITE_EQUIPE})</h2>
                    <button onClick={() => setEscondeLista(!escondeLista)}>
                        {escondeLista ? "Exibir" : "Esconder"}
                    </button>
                </div>

                {!escondeLista && (
                    <div className="equipe-grid">
                        {listaPokemon.map((value) => (
                            <div key={value.uid} className="slot slot-ocupado">
                                <img
                                    src={value.imagem}
                                    alt={value.nome}
                                />

                                <h3>#{value.id}</h3>
                                <p>{value.nome}</p>

                                <div className="tipos">
                                    <span
                                        className="tipo"
                                        style={{ background: CORES_TIPOS[value.tipo] || "#777" }}
                                    >
                                        {value.tipo}
                                    </span>

                                    {value.tipo2 && (
                                        <span
                                            className="tipo"
                                            style={{ background: CORES_TIPOS[value.tipo2] || "#777" }}
                                        >
                                            {value.tipo2}
                                        </span>
                                    )}
                                </div>

                                <button
                                    className="btn-excluir"
                                    onClick={() => excluir(value.uid)}
                                >
                                    Excluir
                                </button>
                            </div>
                        ))}

                        {Array.from({ length: slotsVazios }).map((_, i) => (
                            <div key={`vazio-${i}`} className="slot slot-vazio">
                                <span className="pokebola-icone">●</span>
                                <p>Vazio</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <style jsx>{`
                .pagina {
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 30px;
                    padding: 40px 20px;
                    background: #222;
                    font-family: 'Segoe UI', sans-serif;
                }

                .pokedex-container {
                    display: flex;
                    justify-content: center;
                    width: 100%;
                }

                .pokedex {
                    width: 100%;
                    max-width: 900px;
                    background: linear-gradient(160deg, #ee1c2e 0%, #cc0a24 55%, #a80019 100%);
                    border-radius: 30px 30px 16px 16px;
                    padding: 25px 30px 35px;
                    border: 6px solid #7a0013;
                    box-shadow:
                        0 0 0 4px #ff4a5a inset,
                        0 20px 40px rgba(0,0,0,.5);
                    position: relative;
                }

                .pokedex-topo {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    margin-bottom: 10px;
                }

                .lente {
                    width: 56px;
                    height: 56px;
                    border-radius: 50%;
                    background: radial-gradient(circle at 35% 30%, #7ec8ff 0%, #2f8fe0 40%, #0a4fa0 75%, #063a78 100%);
                    border: 4px solid #eaf6ff;
                    box-shadow:
                        0 0 0 3px #143d66,
                        0 4px 8px rgba(0,0,0,.5);
                    position: relative;
                    flex-shrink: 0;
                }

                .lente-brilho {
                    position: absolute;
                    top: 8px;
                    left: 10px;
                    width: 16px;
                    height: 16px;
                    border-radius: 50%;
                    background: rgba(255,255,255,.85);
                    filter: blur(1px);
                }

                .luzes {
                    display: flex;
                    gap: 8px;
                }

                .luz {
                    width: 14px;
                    height: 14px;
                    border-radius: 50%;
                    border: 2px solid rgba(0,0,0,.3);
                    box-shadow: 0 0 6px rgba(0,0,0,.4) inset;
                }

                .luz.vermelha { background: #ff4d4d; box-shadow: 0 0 8px #ff4d4d; }
                .luz.amarela  { background: #ffd23f; box-shadow: 0 0 8px #ffd23f; }
                .luz.verde    { background: #4dff6a; box-shadow: 0 0 8px #4dff6a; }

                .titulo {
                    text-align: center;
                    color: white;
                    letter-spacing: 2px;
                    text-shadow: 2px 2px 0 rgba(0,0,0,.25);
                    margin: 0 0 20px 0;
                }

                .tela {
                    background: #1c1c1c;
                    border-radius: 16px;
                    padding: 20px;
                    border: 5px solid #111;
                    box-shadow: 0 0 0 3px #444 inset, 0 6px 14px rgba(0,0,0,.4) inset;
                }

                .busca-wrapper {
                    position: relative;
                    margin-bottom: 20px;
                }

                .busca {
                    display: flex;
                    gap: 10px;
                }

                .busca input {
                    flex: 1;
                    padding: 12px 14px;
                    border: none;
                    border-radius: 10px;
                    font-size: 16px;
                    background: #eef7ee;
                    color: #1a1a1a;
                    font-family: 'Courier New', monospace;
                }

                .busca input::placeholder {
                    color: #6b7c6b;
                }

                .busca button {
                    padding: 12px 20px;
                    border: none;
                    border-radius: 10px;
                    background: #2e7d32;
                    color: white;
                    font-weight: bold;
                    cursor: pointer;
                    box-shadow: 0 3px 0 #1b5e20;
                    transition: .1s;
                }

                .busca button:hover { background: #388e3c; }
                .busca button:active { transform: translateY(3px); box-shadow: none; }
                .busca button:disabled { opacity: .6; cursor: not-allowed; }

                .sugestoes-lista {
                    position: absolute;
                    top: calc(100% + 6px);
                    left: 0;
                    right: 90px;
                    background: #eef7ee;
                    border-radius: 10px;
                    list-style: none;
                    max-height: 240px;
                    overflow-y: auto;
                    z-index: 20;
                    box-shadow: 0 8px 20px rgba(0,0,0,.5);
                    border: 2px solid #cfe8cf;
                }

                .sugestao-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 10px 14px;
                    cursor: pointer;
                    font-family: 'Courier New', monospace;
                    color: #1a1a1a;
                    border-bottom: 1px solid #d5e8d5;
                }

                .sugestao-item:last-child { border-bottom: none; }

                .sugestao-item:hover {
                    background: #cfe8cf;
                }

                .sugestao-numero {
                    color: #4a7a4a;
                    font-size: 13px;
                    min-width: 40px;
                }

                .sugestao-nome {
                    text-transform: capitalize;
                    font-weight: bold;
                }

                .pokemon-card {
                    background: #f4fbf4;
                    border-radius: 14px;
                    text-align: center;
                    padding: 20px;
                    border: 3px solid #cfe8cf;
                }

                .pokemon-card h2 {
                    text-transform: capitalize;
                    font-family: 'Courier New', monospace;
                    color: #222;
                }

                .pokemon-card img {
                    width: 180px;
                    image-rendering: pixelated;
                    filter: drop-shadow(0 6px 6px rgba(0,0,0,.3));
                }

                .pokemon-card-botoes {
                    display: flex;
                    gap: 10px;
                    margin-top: 15px;
                }

                .btn-adicionar,
                .btn-descartar {
                    flex: 1;
                    padding: 10px;
                    border: none;
                    border-radius: 10px;
                    font-weight: bold;
                    cursor: pointer;
                    transition: .1s;
                }

                .btn-adicionar {
                    background: #2e7d32;
                    color: white;
                    box-shadow: 0 3px 0 #1b5e20;
                }

                .btn-adicionar:hover { background: #388e3c; }
                .btn-adicionar:active { transform: translateY(3px); box-shadow: none; }

                .btn-descartar {
                    background: #ef4444;
                    color: white;
                    box-shadow: 0 3px 0 #b91c1c;
                }

                .btn-descartar:hover { background: #dc2626; }
                .btn-descartar:active { transform: translateY(3px); box-shadow: none; }

                /* Caixa de equipe, no estilo PC Box / party dos jogos */
                .equipe-box {
                    width: 100%;
                    max-width: 900px;
                    background: linear-gradient(160deg, #4a6fa5 0%, #2c4a75 100%);
                    border: 6px solid #1a2f4d;
                    border-radius: 20px;
                    padding: 20px 25px 25px;
                    box-shadow:
                        0 0 0 4px #6b8fc4 inset,
                        0 15px 30px rgba(0,0,0,.4);
                }

                .equipe-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    color: white;
                    margin-bottom: 15px;
                }

                .equipe-header h2 {
                    text-shadow: 1px 1px 0 rgba(0,0,0,.3);
                    letter-spacing: 1px;
                }

                .equipe-header button {
                    padding: 10px 15px;
                    border: none;
                    border-radius: 10px;
                    background: #ffd23f;
                    color: #4a2f00;
                    font-weight: bold;
                    cursor: pointer;
                    box-shadow: 0 3px 0 #c79b1f;
                }

                .equipe-header button:active { transform: translateY(3px); box-shadow: none; }

                .equipe-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                    gap: 15px;
                    background: #1e3350;
                    padding: 15px;
                    border-radius: 14px;
                    border: 3px solid #0f1f33;
                }

                .slot {
                    border-radius: 14px;
                    padding: 15px;
                    text-align: center;
                    min-height: 180px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }

                .slot-ocupado {
                    background: white;
                    border: 3px solid #333;
                    transition: .2s;
                }

                .slot-ocupado:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 8px 16px rgba(0,0,0,.3);
                }

                .slot-vazio {
                    background: repeating-linear-gradient(
                        45deg,
                        #16283f,
                        #16283f 10px,
                        #1c3453 10px,
                        #1c3453 20px
                    );
                    border: 3px dashed #4a6fa5;
                    color: #6b8fc4;
                }

                .pokebola-icone {
                    font-size: 32px;
                    opacity: .3;
                }

                .slot-vazio p {
                    margin-top: 8px;
                    font-size: 13px;
                    letter-spacing: 1px;
                }

                .slot img {
                    width: 90px;
                    image-rendering: pixelated;
                }

                .slot h3 {
                    margin: 5px 0;
                    font-family: 'Courier New', monospace;
                    color: #666;
                }

                .slot p {
                    text-transform: capitalize;
                    font-weight: bold;
                }

                .tipos {
                    display: flex;
                    justify-content: center;
                    gap: 5px;
                    flex-wrap: wrap;
                    margin-top: 8px;
                }

                .tipo {
                    color: white;
                    padding: 4px 10px;
                    border-radius: 20px;
                    font-size: 12px;
                    text-transform: capitalize;
                    font-weight: bold;
                    text-shadow: 1px 1px 1px rgba(0,0,0,.3);
                }

                .btn-excluir {
                    margin-top: 10px;
                    width: 100%;
                    background: #ef4444;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    padding: 6px;
                    cursor: pointer;
                    font-weight: bold;
                    font-size: 13px;
                    box-shadow: 0 3px 0 #b91c1c;
                }

                .btn-excluir:hover { background: #dc2626; }
                .btn-excluir:active { transform: translateY(2px); box-shadow: none; }
            `}</style>
        </div>
    )
}