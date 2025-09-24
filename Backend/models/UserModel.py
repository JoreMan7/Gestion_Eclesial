"""
Modelo para el manejo de usuarios del sistema
Incluye autenticación y gestión de roles
"""
from database.db_mysql import execute_query
from utils.Security import Security
import logging
from datetime import datetime

class UserModel:
    """Modelo para gestión de usuarios"""
    
    @staticmethod
    def create_user(user_data):
        try:
            now = datetime.now().strftime('%Y-%m-%d %H:%M:%S')

            # 👉 Crear habitante con FechaRegistro y Activo
            habitante_query = """
INSERT INTO habitantes (
    Nombre, Apellido, IdTipoDocumento, NumeroDocumento,
    FechaNacimiento, Hijos, Sexo, Telefono, 
    CorreoElectronico, Direccion, DiscapacidadParaAsistir, Activo
) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, 1)
"""
            habitante_params = (
    user_data.get('nombre'),
    user_data.get('apellido'),
    user_data.get('id_tipo_documento'),
    user_data.get('numero_documento'),
    user_data.get('fecha_nacimiento'),
    user_data.get('hijos', 0),
    user_data.get('sexo'),
    user_data.get('telefono'),
    user_data.get('correo_electronico'),
    user_data.get('direccion'),
    user_data.get('discapacidad_para_asistir', 'Ninguna')
)

            habitante_id = execute_query(habitante_query, habitante_params)

            if habitante_id:
                password_hash = Security.generate_password_hash(user_data.get('password'))

                # 👉 Crear usuario con FechaRegistro y Activo
                user_query = """
                    INSERT INTO usuario (IdTipoUsuario, Contraseña, IdHabitante, Activo, FechaRegistro)
                    VALUES (%s, %s, %s, 1, %s)
                """
                user_params = (
                    user_data.get('id_tipo_usuario'),
                    password_hash,
                    habitante_id,
                    now
                )
                user_id = execute_query(user_query, user_params)

                if user_id:
                    return {
                        'success': True,
                        'message': 'Usuario creado exitosamente',
                        'user_id': user_id
                    }

            return {'success': False, 'message': 'Error al crear usuario'}

        except Exception as e:
            logging.error(f"Error creando usuario: {str(e)}")
            return {'success': False, 'message': f'Error: {str(e)}'}
    
    @staticmethod
    def authenticate_user_by_document(document_type, document_number, password):
        """
        Autentica un usuario por documento y contraseña
        
        Args:
            document_type (str): Tipo de documento
            document_number (str): Número de documento
            password (str): Contraseña del usuario
            
        Returns:
            dict: Datos del usuario autenticado o None
        """
        try:
            query = """
    SELECT 
        u.IdUsuario,
        u.IdTipoUsuario,
        h.Nombre,
        h.Apellido,
        h.CorreoElectronico,
        h.NumeroDocumento,
        h.Telefono,
        h.IdTipoDocumento,
        td.Descripcion as tipo_documento_nombre,  -- 👈 corregido
        tu.Perfil as rol,
        u.Contraseña
    FROM usuario u
    INNER JOIN habitantes h ON u.IdHabitante = h.IdHabitante
    LEFT JOIN tipousuario tu ON u.IdTipoUsuario = tu.IdTipoUsuario
    LEFT JOIN tipodocumento td ON h.IdTipoDocumento = td.IdTipoDocumento
    WHERE h.IdTipoDocumento = %s AND h.NumeroDocumento = %s
"""


            
            user = execute_query(query, (document_type, document_number), fetch_one=True)
            
            if user and Security.check_password_hash(user['Contraseña'], password):
                # Remover contraseña del resultado
                user.pop('Contraseña', None)
                return user
            
            return None
            
        except Exception as e:
            logging.error(f"Error autenticando usuario por documento: {str(e)}")
            return None
    
    @staticmethod
    def get_user_by_id(user_id):
        """
        Obtiene un usuario por su ID
        
        Args:
            user_id (int): ID del usuario
            
        Returns:
            dict: Datos del usuario
        """
        try:
            query = """
                SELECT 
                    u.IdUsuario,
                    u.IdTipoUsuario,
                    h.Nombre,
                    h.Apellido,
                    h.CorreoElectronico,
                    h.NumeroDocumento,
                    h.Telefono,
                    h.Direccion,
                    h.IdTipoDocumento,
                    td.TipoDocumento as tipo_documento_nombre,
                    tu.Perfil as rol
                FROM usuario u
                INNER JOIN habitantes h ON u.IdHabitante = h.IdHabitante
                LEFT JOIN tipousuario tu ON u.IdTipoUsuario = tu.IdTipoUsuario
                LEFT JOIN tipodocumento td ON h.IdTipoDocumento = td.IdTipoDocumento
                WHERE u.IdUsuario = %s
            """
            
            return execute_query(query, (user_id,), fetch_one=True)
            
        except Exception as e:
            logging.error(f"Error obteniendo usuario: {str(e)}")
            return None

    @staticmethod
    def check_document_exists(document_type, document_number):
        """
        Verifica si ya existe un usuario con el documento especificado
        
        Args:
            document_type (str): Tipo de documento
            document_number (str): Número de documento
            
        Returns:
            bool: True si existe, False si no existe
        """
        try:
            query = """
                SELECT COUNT(*) as count
                FROM habitantes h
                WHERE h.IdTipoDocumento = %s AND h.NumeroDocumento = %s
            """
            
            result = execute_query(query, (document_type, document_number), fetch_one=True)
            return result['count'] > 0
            
        except Exception as e:
            logging.error(f"Error verificando documento: {str(e)}")
            return False
