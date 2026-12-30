export const portfolioContent = {
    whoami: {
        greeting: 'Hola, soy Wilfredo.',
        subtitle: 'Backend Developer especializado en Java y Spring Boot.',
        tagline: 'Arquitectura limpia · API REST · Sistemas distribuidos',
        summary: 'Transformo reglas de negocio complejas en API robustas, seguras y mantenibles.',
    },

    about: [
        'Soy Wilfredo Alexis Mariano, desarrollador backend enfocado en el ecosistema Java y Spring Boot.',
        'Disfruto resolver problemas lógicos, modelar datos y escribir código limpio, profundizando continuamente en arquitectura de software y sistemas distribuidos.',
    ],

    skillTags: [
        'Java 21',
        'Spring Boot',
        'React',
        'JUnit 5',
    ],

    skills: [
        'Backend · API REST · Event-driven',
        '• Lenguaje y framework: Java 21, Spring Boot, Spring Data JPA / Hibernate',
        '• Mensajería y datos: Kafka, PostgreSQL, Redis',
        '• Calidad y entrega: JUnit 5, GitHub Actions (CI)',
        '• Frontend: React, TypeScript',
    ],

    projects: [
        'Bienvenido a mis proyectos. API empresariales, sistemas distribuidos y soluciones diseñadas con buenas prácticas de ingeniería.',

        'Cada repositorio refleja mi enfoque en arquitectura limpia, trazabilidad, gestión de estados y calidad del código.',

        '[01] courier-logistics-api — Motor de cotización aduanal (DGA) y trazabilidad logística con máquina de estados (Java 21 · Spring Boot · JPA).',

        'GitHub: https://github.com/WilfredoAM22/courier-logistics-api',

        '[02] motor-conciliacion-pagos — Sistema distribuido para conciliación en tiempo real, idempotencia y partida doble (Java 21 · Kafka · Redis · PostgreSQL).',

        'GitHub: https://github.com/WilfredoAM22/motor-conciliacion-pagos',
    ],

    projectList: [
        {
            id: '01',
            slug: 'courier-logistics-api',
            title: 'courier-logistics-api',
            description: 'Cotizador aduanal y rastreo',
            stack: 'Java / Spring Boot',
            repoUrl: 'https://github.com/WilfredoAM22/courier-logistics-api',
        },
        {
            id: '02',
            slug: 'motor-conciliacion-pagos',
            title: 'motor-conciliacion-pagos',
            description: 'Pagos orientados a eventos',
            stack: 'Java / Eventos',
            repoUrl: 'https://github.com/WilfredoAM22/motor-conciliacion-pagos',
        },
    ],
    projectDetails: {
        'courier-logistics-api': {
            category: 'LOGÍSTICA',
            title: 'Courier Logistics API',
            description: 'API empresarial para cotización aduanal bajo normativa DGA y trazabilidad logística mediante una máquina de estados.',
            technologies: [
                'Java 21',
                'Spring Boot',
                'Spring Data JPA',
                'JUnit 5',
            ],
            features: [
                {
                    title: 'Cotización aduanal',
                    description: 'Cálculo tributario automatizado, diferenciando productos exentos y gravados.',
                },
                {
                    title: 'Rastreo de envíos',
                    description: 'Máquina de estados estricta y bitácora auditable de eventos.',
                },
            ],
            repoUrl: 'https://github.com/WilfredoAM22/courier-logistics-api',
        },

        'motor-conciliacion-pagos': {
            category: 'PAGOS',
            title: 'Motor de Conciliación de Pagos',
            description: 'Sistema distribuido orientado a eventos para procesamiento idempotente de transacciones, contabilidad de partida doble y cuadre automático de saldos.',
            technologies: [
                'Java 21',
                'Spring Boot',
                'Apache Kafka',
                'PostgreSQL',
                'Redis',
            ],
            features: [
                {
                    title: 'Conciliación de pagos',
                    description: 'Asientos de partida doble y cuadre automático de saldos.',
                },
                {
                    title: 'Procesamiento orientado a eventos',
                    description: 'Idempotencia en Redis y máquina de estados tolerante a fallos.',
                },
            ],
            repoUrl: 'https://github.com/WilfredoAM22/motor-conciliacion-pagos',
        },
    },

    contact: [
        '¿Listo para construir algo sólido? Hablemos ↗',
        '• Status: 200 OK — Disponible para nuevos retos',
        '• Destino: Enlaces a perfiles disponibles a continuación.',
    ]
};
