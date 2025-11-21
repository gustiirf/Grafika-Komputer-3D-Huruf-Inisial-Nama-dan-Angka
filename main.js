// main.js

function main() {
    const canvas = document.getElementById("myCanvas");
    const gl = canvas.getContext("webgl");
    
    // Inisialisasi Buffer
    const vertexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW);

    const normalBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);

    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices_triangles), gl.STATIC_DRAW);

    // Kompilasi Shader
    const vertexShaderCode = document.getElementById("vertexShader").text;
    const vertexShader = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vertexShader, vertexShaderCode);
    gl.compileShader(vertexShader);
    if (!gl.getShaderParameter(vertexShader, gl.COMPILE_STATUS)) {
        console.error('ERROR compiling vertex shader!', gl.getShaderInfoLog(vertexShader));
        return;
    }

    const fragmentShaderCode = document.getElementById("fragmentShader").text;
    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fragmentShader, fragmentShaderCode);
    gl.compileShader(fragmentShader);
    if (!gl.getShaderParameter(fragmentShader, gl.COMPILE_STATUS)) {
        console.error('ERROR compiling fragment shader!', gl.getShaderInfoLog(fragmentShader));
        return;
    }

    // Membuat Program WebGL
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    // Menghubungkan Buffer ke Atribut Shader
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    const aPosition = gl.getAttribLocation(program, "aPosition");
    gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(aPosition);
    
    gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
    const aNormal = gl.getAttribLocation(program, "aNormal");
    gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(aNormal);

    // Mengambil lokasi Uniform Matriks
    const uProj = gl.getUniformLocation(program, "uProj");
    const uView = gl.getUniformLocation(program, "uView");
    const uModel = gl.getUniformLocation(program, "uModel");
    const uNormalMatrix = gl.getUniformLocation(program, "uNormalMatrix");
    
    // Lokasi Uniform untuk Pencahayaan & Material
    const uViewPosition = gl.getUniformLocation(program, "uViewPosition");
    const uLight = {
        position: gl.getUniformLocation(program, "uLight.position"),
        color: gl.getUniformLocation(program, "uLight.color"),
    };
    const uMaterial = {
        ambient: gl.getUniformLocation(program, "uMaterial.ambient"),
        diffuse: gl.getUniformLocation(program, "uMaterial.diffuse"),
        specular: gl.getUniformLocation(program, "uMaterial.specular"),
        shininess: gl.getUniformLocation(program, "uMaterial.shininess"),
    };

    // === DEFINISI MATERIAL ===
    const materials = {
        greenPlastic: {
            ambient: [0.0, 0.1, 0.06],
            diffuse: [0.2, 1.0, 0.2],
            specular: [0.3, 0.3, 0.3],
            shininess: 32.0
        },
        bluePlastic: {
            ambient: [0.0, 0.05, 0.1],
            diffuse: [0.2, 0.2, 1.0],
            specular: [0.3, 0.3, 0.3],
            shininess: 32.0
        },
        redShiny: {
            ambient: [0.17, 0.0, 0.0],
            diffuse: [1.0, 0.2, 0.2],
            specular: [0.8, 0.8, 0.8], // Kilau lebih terang
            shininess: 128.0           // Kilau lebih tajam
        },
        gold: {
            ambient: [0.24725, 0.1995, 0.0745],
            diffuse: [0.75164, 0.60648, 0.22648],
            specular: [0.628281, 0.555802, 0.366065],
            shininess: 51.2
        }
    };

    // Matriks (MVP)
    const projMatrix = glMatrix.mat4.create();
    const viewMatrix = glMatrix.mat4.create();
    const modMatrix = glMatrix.mat4.create();
    const normalMatrix = glMatrix.mat4.create();

    glMatrix.mat4.perspective(projMatrix,
        glMatrix.glMatrix.toRadian(75),
        canvas.width / canvas.height, 0.1, 100.0
    );

    const cameraPosition = [0, -0.5, -3];

    // Logika Interaksi dan Animasi (sama seperti sebelumnya)
    let rotationX = -0.3;
    let rotationY = 0;
    let angle = 0;
    let isDragging = false;
    let lastMouseX = -1;
    let lastMouseY = -1;

    canvas.onmousedown = (event) => { isDragging = true; lastMouseX = event.clientX; lastMouseY = event.clientY; canvas.style.cursor = "grabbing"; };
    canvas.onmouseup = () => { isDragging = false; canvas.style.cursor = "grab"; };
    canvas.onmousemove = (event) => {
        if (!isDragging) return;
        const dx = event.clientX - lastMouseX;
        const dy = event.clientY - lastMouseY;
        rotationY += dx * 0.01;
        rotationX += dy * 0.01;
        lastMouseX = event.clientX;
        lastMouseY = event.clientY;
    };

    // Fungsi Render Utama
    function render() {
        if (!freeze) {
            angle += 0.01;
        }

        // Update Matriks
        glMatrix.mat4.fromYRotation(modMatrix, angle);
        glMatrix.mat4.identity(viewMatrix);
        glMatrix.mat4.translate(viewMatrix, viewMatrix, cameraPosition);
        glMatrix.mat4.rotate(viewMatrix, viewMatrix, rotationX, [1, 0, 0]);
        glMatrix.mat4.rotate(viewMatrix, viewMatrix, rotationY, [0, 1, 0]);
        glMatrix.mat4.invert(normalMatrix, modMatrix);
        glMatrix.mat4.transpose(normalMatrix, normalMatrix);

        // Proses Menggambar
        gl.enable(gl.DEPTH_TEST);
        gl.clearColor(0.1, 0.1, 0.1, 1.0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

        // Mengirim data matriks dan uniform global ke shader
        gl.uniformMatrix4fv(uProj, false, projMatrix);
        gl.uniformMatrix4fv(uView, false, viewMatrix);
        gl.uniformMatrix4fv(uModel, false, modMatrix);
        gl.uniformMatrix4fv(uNormalMatrix, false, normalMatrix);
        gl.uniform3fv(uViewPosition, cameraPosition);
        
        // Mengirim data cahaya
        gl.uniform3fv(uLight.position, [2.0, 3.0, -3.0]);
        gl.uniform3fv(uLight.color, [1.0, 1.0, 1.0]);

        // Gambar setiap objek dengan materialnya masing-masing
        geometriesToDraw.forEach(geom => {
            // 1. Ambil material yang sesuai
            const currentMaterial = materials[geom.materialKey];

            // 2. Set uniform material untuk objek ini
            gl.uniform3fv(uMaterial.ambient, currentMaterial.ambient);
            gl.uniform3fv(uMaterial.diffuse, currentMaterial.diffuse);
            gl.uniform3fv(uMaterial.specular, currentMaterial.specular);
            gl.uniform1f(uMaterial.shininess, currentMaterial.shininess);

            // 3. Gambar objek
            gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
            gl.drawElements(
                gl.TRIANGLES, 
                geom.indexCount, 
                gl.UNSIGNED_SHORT, 
                geom.indexOffset * 2 // Offset dalam bytes (Uint16 = 2 bytes)
            );
        });

        requestAnimationFrame(render);
    }
    render();
}