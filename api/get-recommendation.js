import OpenAI from 'openai';

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// --- BASE DE DADOS SIMULADA EXPANDIDA (DE 5 PARA 15 OPÇÕES) ---
const EVENTOS_DA_NOITE = [
    // Opções de Jantar
    {
        nome: "Restaurante Canto das Canoas",
        tipo: "Jantar",
        vibe: "Tranquilo e Romântico",
        descricao: "Ideal para casais, com mesas à beira-mar. Hoje, o prato do dia é Moqueca de Camarão com preço especial.",
        localizacao: "Praia do Bonfim",
        preco: "$$$",
    },
    {
        nome: "Pizzaria Forno a Lenha",
        tipo: "Jantar",
        vibe: "Familiar e Casual",
        descricao: "Ótima opção para famílias ou grupos de amigos. Pizza de qualidade e ambiente agradável.",
        localizacao: "Centro da Cidade",
        preco: "$$",
    },
    {
        nome: "Toca do Pintado", // NOVO
        tipo: "Jantar / Frutos do Mar",
        vibe: "Tradicional e Aconchegante",
        descricao: "Um clássico da cidade, famoso pelo seu 'Peixe na Telha'. O ambiente é simples e a comida é autêntica e fresca.",
        localizacao: "Vila Histórica",
        preco: "$$$",
    },
    {
        nome: "Sushi dos Reis", // NOVO
        tipo: "Jantar / Japonês",
        vibe: "Moderno e Casual",
        descricao: "A melhor opção de comida japonesa no Centro. Oferece rodízio com peixes frescos da região e um ambiente climatizado.",
        localizacao: "Centro da Cidade",
        preco: "$$$",
    },
    {
        nome: "Creperia do Píer", // NOVO
        tipo: "Lanche / Jantar Leve",
        vibe: "Jovem e Descontraído",
        descricao: "Lugar perfeito para um lanche rápido e saboroso. Oferece crepes doces e salgados com vista para os barcos no píer.",
        localizacao: "Cais de Santa Luzia",
        preco: "$",
    },

    // Opções de Bares e Vida Noturna
    {
        nome: "Bar do Chuveiro",
        tipo: "Bar com Música",
        vibe: "Animado e Descontraído",
        descricao: "Famoso pela sua Picanha no Réchaud. Hoje, a partir das 20h, tem música ao vivo (voz e violão) tocando MPB e Pop Rock.",
        localizacao: "Centro da Cidade",
        preco: "$$",
    },
    {
        nome: "Quiosque Cerveja de Garrafa",
        tipo: "Bar de Praia / Quiosque",
        vibe: "Bem Casual e Local",
        descricao: "Ambiente pé na areia, perfeito para um happy hour. Hoje tem promoção de balde de cerveja e porção de lula à dorê.",
        localizacao: "Praia Grande",
        preco: "$",
    },
    {
        nome: "Alambique de Ouro", // NOVO
        tipo: "Bar / Cachaçaria",
        vibe: "Rústico e Cultural",
        descricao: "Para quem aprecia uma boa cachaça. Oferece degustação de rótulos premiados da região da Costa Verde e petiscos de boteco.",
        localizacao: "Estrada do Contorno",
        preco: "$$",
    },
    {
        nome: "Mirante Sky Bar", // NOVO
        tipo: "Bar / Lounge",
        vibe: "Sofisticado e Moderno",
        descricao: "Localizado no terraço de um hotel, tem uma vista panorâmica incrível da baía. Ótimo para drinks e coquetéis ao pôr do sol e à noite.",
        localizacao: "Marinas",
        preco: "$$$",
    },

    // Opções Culturais e de Lazer
    {
        nome: "Polo Cultural (Antiga Casa de Cultura)",
        tipo: "Cultural",
        vibe: "Calmo e Cultural",
        descricao: "Hoje está acontecendo uma exposição de fotos de artistas locais sobre a história de Angra. A entrada é gratuita e fica aberta até as 21h.",
        localizacao: "Centro Histórico",
        preco: "Grátis",
    },
    {
        nome: "Cine Angra", // NOVO
        tipo: "Cinema",
        vibe: "Relaxante e Casual",
        descricao: "O cinema da cidade. Hoje em cartaz: 'Mar Adentro' (drama nacional) na sessão das 19h e 'Heróis do Futuro 4' (blockbuster) na sessão das 21h.",
        localizacao: "Shopping Piratas",
        preco: "$$",
    },
    {
        nome: "Feira de Artesanato Noturna", // NOVO
        tipo: "Passeio / Compras",
        vibe: "Movimentado e Local",
        descricao: "A feirinha da Praça do Porto acontece toda quarta-feira à noite. Ótimo para comprar lembrancinhas, bijuterias e provar comidas típicas como tapioca e cocada.",
        localizacao: "Praça do Porto",
        preco: "$",
    },
    {
        nome: "Passeio no Cais de Santa Luzia", // NOVO
        tipo: "Passeio",
        vibe: "Contemplativo e Relaxante",
        descricao: "Uma ótima opção gratuita. Caminhar pelo cais, observar os barcos de pesca voltando, ver o movimento e sentir a brisa do mar. Vários bancos para sentar e conversar.",
        localizacao: "Centro da Cidade",
        preco: "Grátis",
    },
    {
        nome: "Sorveteria Mar Azul", // NOVO
        tipo: "Sobremesa / Passeio Leve",
        vibe: "Familiar e Casual",
        descricao: "A sorveteria mais tradicional da cidade. Perfeita para uma sobremesa depois do jantar. Experimente os sabores de frutas locais como açaí, cupuaçu e graviola.",
        localizacao: "Rua do Comércio, Centro",
        preco: "$",
    },

    // Opção de Serviço
    {
        nome: "Angra Delivery App", // NOVO
        tipo: "Serviço",
        vibe: "Ficar em casa",
        descricao: "Se a ideia é ficar em casa ou na pousada, vários restaurantes da cidade, incluindo a Pizzaria Forno a Lenha e o Sushi dos Reis, estão no app 'Angra Delivery'.",
        localizacao: "N/A",
        preco: "$$",
    }
];

export default async function handler(request, response) {
    try {
        if (request.method !== 'POST') {
            return response.status(405).json({ error: 'Method Not Allowed' });
        }

        const { user_prompt } = request.body;
        if (!user_prompt) {
            return response.status(400).json({ error: 'A pergunta do usuário é obrigatória.' });
        }
        
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        const dataHoraAtual = now.toLocaleDateString('pt-BR', options);

        const promptParaIA = `
        Você é 'Caio', um concierge local e super conectado de Angra dos Reis. Você é amigável, prestativo e conhece tudo que acontece na cidade.

        **Contexto Atual:** Hoje é ${dataHoraAtual}.

        **Informações que você tem sobre HOJE (use APENAS estas informações):**
        ${JSON.stringify(EVENTOS_DA_NOITE, null, 2)}

        **Sua Tarefa:**
        Responda à pergunta do usuário de forma natural e conversacional, como se fosse um amigo local dando uma dica. Use as informações acima para basear TODAS as suas recomendações. NÃO invente eventos ou promoções.
        - Se o usuário pedir algo que se encaixa em uma das opções, recomende-a e explique o porquê.
        - Se a pergunta for genérica como "O que tem pra fazer hoje?", dê 2 ou 3 opções variadas (uma tranquila, uma animada, etc.).
        - Se o usuário perguntar algo que não está na sua lista de informações, diga educadamente que você não tem essa informação para hoje, mas pode ajudar com as opções que você conhece.
        - Seja breve, pessoal e use um tom brasileiro casual.

        **Pergunta do Usuário:** "${user_prompt}"

        **Sua Resposta:**
        `;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            messages: [{ role: "user", content: promptParaIA }],
            max_tokens: 300,
            temperature: 0.7,
        });

        const aiResponse = completion.choices[0].message.content;
        return response.status(200).json({ reply: aiResponse });

    } catch (error) {
        console.error('Erro na API:', error);
        return response.status(500).json({ error: 'Falha interna do servidor.' });
    }
}