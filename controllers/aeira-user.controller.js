const User = require('../models/AeiraUser.model');
const bcrypt = require('bcryptjs');

// REGEX password: letras + números, mínimo 6, permite caracteres especiales
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{6,}$/;

// REGISTRO
exports.createUser = async (req, res) => {
  const { email, password } = req.body;
  console.log(`[Registro] Intentando registrar email: ${email}`);

  //  Validar email
  if (!email || !email.includes('@')) {
    console.log(`[Registro] Falló: Email inválido (${email})`);
    return res.status(400).json({
      message: 'Email inválido'
    });
  }

  // Validar password
  if (!passwordRegex.test(password)) {
    console.log(`[Registro] Falló: Contraseña no cumple requisitos regex para email: ${email}`);
    return res.status(400).json({
      message:
        'La clave debe tener mínimo 6 caracteres e incluir letras y números'
    });
  }

  //  Verificar si el correo ya existe
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    console.log(`[Registro] Falló: El correo ya está registrado: ${email}`);
    return res.status(400).json({
      message: 'El correo ya está registrado'
    });
  }

  // Encriptar password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Crear usuario
  const user = await User.create({
    email,
    password: hashedPassword
  });

  console.log(`[Registro] Éxito: Usuario creado con ID: ${user._id}`);

  res.json({
    id: user._id,
    email: user.email,
    role: user.role
  });
};

// LOGIN
exports.login = async (req, res) => {
  const { email, password } = req.body;
  console.log(`[Login] Intentando iniciar sesión para email: ${email}`);

  // Buscar usuario por correo
  const user = await User.findOne({ email });
  if (!user) {
    console.log(`[Login] Falló: El correo no existe: ${email}`);
    return res.status(401).json({
      message: 'El correo no existe'
    });
  }

  // Comparar password
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    console.log(`[Login] Falló: Contraseña incorrecta para email: ${email}`);
    return res.status(401).json({
      message: 'Contraseña incorrecta'
    });
  }

  // Login exitoso
  console.log(`[Login] Éxito: Sesión iniciada para email: ${email}`);
  res.json({
    id: user._id,
    email: user.email,
    role: user.role
  });
};

// CRUD restante
exports.getUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
};

exports.updateUser = async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(user);
};

exports.deleteUser = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  res.json({ message: 'User deleted' });
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, newPassword } = req.body;

    // 1. Validaciones
    if (!email || !newPassword) {
      return res.status(400).json({
        message: 'Email y nueva contraseña son obligatorios'
      });
    }

    if (newPassword.length < 6 || 
        !/[A-Za-z]/.test(newPassword) || 
        !/[0-9]/.test(newPassword)) {
      return res.status(400).json({
        message: 'La clave debe tener mínimo 6 caracteres e incluir letras y números'
      });
    }

    // 2. Buscar usuario
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: 'El correo no existe'
      });
    }

    // 3. Encriptar nueva contraseña
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // 4. Guardar cambios
    await user.save();

    // 5. Respuesta OK
    res.json({
      message: 'Contraseña actualizada correctamente'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Error al actualizar la contraseña'
    });
  }
};
