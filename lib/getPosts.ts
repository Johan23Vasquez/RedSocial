export type Post = {
    id: number;
    title: string;
    content: string;
    image: string;
    timestamp: string;
    random: number;
};

const images = [
    "/assets/imagen1.jpg",
    "/assets/imagen2.jpg",
    "/assets/imagen3.jpg",
];

export async function getPosts(options?: RequestInit): Promise<Post[]> {
    // Fetch que simula el cache de Next
    await fetch("https://example.com", options);

    return Array.from({ length: 5 }).map((_, i) => ({
        id: i + 1,
        title: `Post ${i + 1}`,
        content: "Contenido de ejemplo",
        image: images[Math.floor(Math.random() * images.length)],
        timestamp: new Date().toISOString(),
        random: Math.random(),
    }));
}