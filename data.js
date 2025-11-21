// data.js

const originalGeoms = {
    r: {
        // color: [0.2, 1.0, 0.2], // Dihapus
        materialKey: 'greenPlastic', // Ditambahkan
        components: [
            [-0.3, -0.5, 0.15, -0.1, -0.5, 0.15, -0.1, 0.5, 0.15, -0.3, 0.5, 0.15, -0.3, -0.5, -0.15, -0.1, -0.5, -0.15, -0.1, 0.5, -0.15, -0.3, 0.5, -0.15],
            [-0.3, 0.3, 0.15, 0.3, 0.3, 0.15, 0.3, 0.5, 0.15, -0.3, 0.5, 0.15, -0.3, 0.3, -0.15, 0.3, 0.3, -0.15, 0.3, 0.5, -0.15, -0.3, 0.5, -0.15],
            [0.1, 0.0, 0.15, 0.3, 0.0, 0.15, 0.3, 0.3, 0.15, 0.1, 0.3, 0.15, 0.1, 0.0, -0.15, 0.3, 0.0, -0.15, 0.3, 0.3, -0.15, 0.1, 0.3, -0.15],
            [-0.1, 0.0, 0.15, 0.1, 0.0, 0.15, 0.3, -0.5, 0.15, 0.1, -0.5, 0.15, -0.1, 0.0, -0.15, 0.1, 0.0, -0.15, 0.3, -0.5, -0.15, 0.1, -0.5, -0.15]
        ],
        offset: [-1.0, 0.0, 0.0]
    },
    a: {
        // color: [0.2, 0.2, 1.0], // Dihapus
        materialKey: 'bluePlastic', // Ditambahkan
        components: [
            [-0.4, -0.5, 0.15, -0.2, -0.5, 0.15, 0.0, 0.5, 0.15, -0.2, 0.5, 0.15, -0.4, -0.5, -0.15, -0.2, -0.5, -0.15, 0.0, 0.5, -0.15, -0.2, 0.5, -0.15],
            [0.2, -0.5, 0.15, 0.4, -0.5, 0.15, 0.2, 0.5, 0.15, 0.0, 0.5, 0.15, 0.2, -0.5, -0.15, 0.4, -0.5, -0.15, 0.2, 0.5, -0.15, 0.0, 0.5, -0.15],
            [-0.1, -0.1, 0.15, 0.1, -0.1, 0.15, 0.1, 0.1, 0.15, -0.1, 0.1, 0.15, -0.1, -0.1, -0.15, 0.1, -0.1, -0.15, 0.1, 0.1, -0.15, -0.1, 0.1, -0.15]
        ],
        offset: [0.0, 0.0, 0.0]
    },
    f: {
        // color: [1.0, 0.2, 0.2], // Dihapus
        materialKey: 'redShiny', // Ditambahkan
        components: [
            [-0.3, -0.5, 0.15, -0.1, -0.5, 0.15, -0.1, 0.5, 0.15, -0.3, 0.5, 0.15, -0.3, -0.5, -0.15, -0.1, -0.5, -0.15, -0.1, 0.5, -0.15, -0.3, 0.5, -0.15],
            [-0.3, 0.3,  0.15, 0.3, 0.3, 0.15, 0.3, 0.5, 0.15, -0.3, 0.5, 0.15, -0.3, 0.3, -0.15, 0.3, 0.3, -0.15, 0.3, 0.5, -0.15, -0.3, 0.5, -0.15],
            [-0.3, -0.1, 0.15, 0.2, -0.1, 0.15, 0.2, 0.1, 0.15, -0.3, 0.1, 0.15, -0.3, -0.1, -0.15, 0.2, -0.1, -0.15, 0.2, 0.1, -0.15, -0.3, 0.1, -0.15]
        ],
        offset: [1.0, 0.0, 0.0]
    },
    nine: {
        // color: [1.0, 1.0, 0.2], // Dihapus
        materialKey: 'gold', // Ditambahkan
        components: [
            [-0.2, 0.0, 0.15, 0.2, 0.0, 0.15, 0.2, 0.4, 0.15, -0.2, 0.4, 0.15, -0.2, 0.0, -0.15, 0.2, 0.0, -0.15, 0.2, 0.4, -0.15, -0.2, 0.4, -0.15],
            [0.0, -0.5, 0.15, 0.2, -0.5, 0.15, 0.2, 0.2, 0.15, 0.0, 0.2, 0.15, 0.0, -0.5, -0.15, 0.2, -0.5, -0.15, 0.2, 0.2, -0.15, 0.0, 0.2, -0.15]
        ],
        offset: [0.0, -1.0, 0.0]
    }
};

// Data untuk menggambar
var vertices = [];
var normals = [];
var indices_triangles = [];
const geometriesToDraw = [];

// Data normal untuk setiap sisi kubus
const cubeNormals = [
    [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [-1, 0, 0], [1, 0, 0]
];

let vertexOffset = 0;
let indexOffset = 0;

for (const key in originalGeoms) {
    const geom = originalGeoms[key];
    const [offX, offY, offZ] = geom.offset;
    let totalIndicesForGeom = 0;

    geom.components.forEach(componentVertices => {
        const v = componentVertices;
        const points = [];
        for (let i = 0; i < v.length; i += 3) {
            points.push([v[i] + offX, v[i+1] + offY, v[i+2] + offZ]);
        }
        
        const cubeData = [
            ...points[0], ...points[1], ...points[2], ...points[3], // Depan
            ...points[4], ...points[5], ...points[6], ...points[7], // Belakang
            ...points[3], ...points[2], ...points[6], ...points[7], // Atas
            ...points[0], ...points[1], ...points[5], ...points[4], // Bawah
            ...points[0], ...points[3], ...points[7], ...points[4], // Kiri
            ...points[1], ...points[2], ...points[6], ...points[5]  // Kanan
        ];
        vertices.push(...cubeData);
        
        for (let i = 0; i < 6; i++) {
            for (let j = 0; j < 4; j++) {
                normals.push(...cubeNormals[i]);
            }
        }
        
        for (let i = 0; i < 6; i++) {
            const base = vertexOffset + i * 4;
            indices_triangles.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
        
        vertexOffset += 24;
        totalIndicesForGeom += 36; // Setiap komponen (kubus) memiliki 6 sisi * 2 segitiga * 3 vertex = 36 indices
    });

    // Simpan informasi untuk penggambaran terpisah
    geometriesToDraw.push({
        materialKey: geom.materialKey,
        indexCount: totalIndicesForGeom,
        indexOffset: indexOffset
    });
    indexOffset += totalIndicesForGeom;
}