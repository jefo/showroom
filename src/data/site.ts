export const site = {
  name: "showroom",
  author: "Евгений Кайзин",
  email: "jefo.work@gmail.com",
  telegram: "",
  github: "https://github.com/jefo",
  devPortfolio: "https://jefo.github.io/portfolio/",
  year: 2026,
};

export const scenarios = [
  { id: "workloads", label: "Workloads and nodes", short: "Workloads" },
  { id: "gpu-sharing", label: "GPU sharing", short: "GPU sharing" },
  { id: "gpu-capacity", label: "GPU capacity", short: "GPU capacity" },
  { id: "storage", label: "Storage", short: "Storage" },
  { id: "databases", label: "Databases", short: "Databases" },
] as const;
