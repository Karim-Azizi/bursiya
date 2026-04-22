// Add these types to your existing types.ts file

export type AdminUser = {
    id: string;
    email: string;
    full_name: string | null;
    is_active: boolean;
    auth_user_id: string | null;
    created_at: string;
    updated_at: string;
  };
  
  export type Role = {
    id: string;
    name: string;
    description: string | null;
    created_at: string;
  };
  
  export type Permission = {
    id: string;
    name: string;
    description: string | null;
  };
  
  export type AdminUserWithRoles = AdminUser & {
    roles: (Role & {
      permissions: Permission[];
    })[];
  };
  
  export type CreateAdminUserDTO = {
    email: string;
    password: string;
    full_name?: string;
    role_ids?: string[];
  };
  
  export type UpdateAdminUserDTO = {
    full_name?: string;
    is_active?: boolean;
    role_ids?: string[];
  };
  
  export type CreateRoleDTO = {
    name: string;
    description?: string;
    permission_ids?: string[];
  };
  
  export type UpdateRoleDTO = {
    name?: string;
    description?: string;
    permission_ids?: string[];
  };