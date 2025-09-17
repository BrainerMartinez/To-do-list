const express = require("express"); // Importa express para crear servidor y rutas
const mongoose = require("mongoose"); // Para manejar la conexión con MongoDB
const cors = require("cors"); // Para permitir peticiones desde otros orígenes
const bcrypt = require("bcrypt"); // Para hashear contraseñas

  const app = express();

  // Middlewares
  app.use(cors()); // Acepta peticiones de cualquier origen
  app.use(express.json()); // Permite que el servidor entienda JSON
app.use(express.static('app')); // Sirve archivos estáticos desde la carpeta 'app'
app.use('/js', express.static('public')); // Sirve archivos JavaScript desde la carpeta 'public' con prefijo '/js'

  // Conexión a la base de datos
  mongoose.connect("mongodb://127.0.0.1:27017/todoapp")
    .then(() => console.log(" Conexión exitosa a MongoDB"))
    .catch(err => console.log(" Conexión fallida:", err));

const Task = mongoose.model("Task", new mongoose.Schema({
  text: String,
  completed: { type: Boolean, default: false }
}));

// Modelo de Usuario
const User = mongoose.model("User", new mongoose.Schema({
  usuario: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  fechaRegistro: { type: Date, default: Date.now }
}));

  app.use(express.static (__dirname + "/public"));

// Ruta principal que sirve el login
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/app/login.html');
});

// Ruta de registro
app.post('/register', async (req, res) => {
  try {
    const { usuario, email, password } = req.body;
    
    // Verificar si el usuario o email ya existe
    const existingUser = await User.findOne({ 
      $or: [{ email: email }, { usuario: usuario }] 
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'El usuario o email ya existe' 
      });
    }
    
    // Hashear la contraseña
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Crear nuevo usuario
    const newUser = new User({
      usuario: usuario,
      email: email,
      password: hashedPassword
    });
    
    await newUser.save();
    
    res.json({ 
      success: true, 
      message: 'Usuario registrado exitosamente' 
    });
    
  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor' 
    });
  }
});

// Ruta de login
app.post('/login', async (req, res) => {
  try {
    const { usuario, password } = req.body;
    
    // Buscar usuario por email o nombre de usuario
    const user = await User.findOne({ 
      $or: [{ email: usuario }, { usuario: usuario }] 
    });
    
    if (!user) {
      return res.status(400).json({ 
        success: false, 
        message: 'Credenciales inválidas' 
      });
    }
    
    // Verificar contraseña
    const isValidPassword = await bcrypt.compare(password, user.password);
    
    if (!isValidPassword) {
      return res.status(400).json({ 
        success: false, 
        message: 'Credenciales inválidas' 
      });
    }
    
    res.json({ 
      success: true, 
      message: 'Login exitoso',
      user: {
        id: user._id,
        usuario: user.usuario,
        email: user.email
      }
    });
    
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error interno del servidor' 
    });
  }
});

// Rutas para ver datos de la base de datos (solo para desarrollo)
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find({}, { password: 0 }); // Excluir contraseñas por seguridad
    res.json({
      totalUsers: users.length,
      users: users
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/database-info', async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const taskCount = await Task.countDocuments();
    
    res.json({
      database: 'todoapp',
      collections: {
        users: userCount,
        tasks: taskCount
      },
      status: 'connected'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

//aqui voy hacer la crud

  app.get('/tasks', async (req, res) => {
    const tasks = await Task.find();
    res.json(tasks);
  });

  app.post('/tasks', async (req, res) => {
    const task = new Task({ text: req.body.text });
    await task.save();
    res.json(task);
  });

  app.put("/tasks/:id", async (req, res) => {
      const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
      res.json(task);
  });

  app.delete("/tasks/:id", async (req, res) => {
      await Task.findByIdAndDelete(req.params.id);
      res.json({ message: "Tarea eliminada" });
  });

  app.listen(3000, () => console.log('🚀 Servidor en http://localhost:3000'));

