import { createClient } from '@/lib/supabase/client';

export class AdminUserService {
  private supabase = createClient();

  async getUsers() {
    const { data, error } = await this.supabase
      .from('admin_users')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  }

  async getRoles() {
    const { data, error } = await this.supabase
      .from('roles')
      .select('*')
      .order('name');
    
    if (error) throw error;
    return data || [];
  }

  async getAllPermissions() {
    const { data, error } = await this.supabase
      .from('permissions')
      .select('*')
      .order('name');
    
    if (error) throw error;
    return data || [];
  }

  async getRoleWithPermissions(roleId: string) {
    const { data: role, error: roleError } = await this.supabase
      .from('roles')
      .select('*')
      .eq('id', roleId)
      .single();
    
    if (roleError) throw roleError;

    const { data: permissions, error: permError } = await this.supabase
      .from('role_permissions')
      .select('permissions(*)')
      .eq('role_id', roleId);
    
    if (permError) throw permError;

    return {
      role,
      permissions: permissions?.map((rp: any) => rp.permissions) || []
    };
  }

  async createRole(name: string, description: string, permissionIds: string[] = []) {
    // Create role
    const { data: role, error: roleError } = await this.supabase
      .from('roles')
      .insert({ name, description })
      .select()
      .single();
    
    if (roleError) throw roleError;

    // Add permissions
    if (permissionIds && permissionIds.length > 0) {
      const assignments = permissionIds.map(permissionId => ({
        role_id: role.id,
        permission_id: permissionId
      }));

      const { error: permError } = await this.supabase
        .from('role_permissions')
        .insert(assignments);
      
      if (permError) throw permError;
    }

    return role;
  }

  async updateRole(roleId: string, name: string, description: string, permissionIds: string[] = []) {
    // Update role
    const { error: roleError } = await this.supabase
      .from('roles')
      .update({ name, description })
      .eq('id', roleId);
    
    if (roleError) throw roleError;

    // Remove existing permissions
    await this.supabase
      .from('role_permissions')
      .delete()
      .eq('role_id', roleId);

    // Add new permissions
    if (permissionIds && permissionIds.length > 0) {
      const assignments = permissionIds.map(permissionId => ({
        role_id: roleId,
        permission_id: permissionId
      }));

      const { error: permError } = await this.supabase
        .from('role_permissions')
        .insert(assignments);
      
      if (permError) throw permError;
    }
  }

  async deleteRole(roleId: string) {
    // Check if role is assigned to any users
    const { count, error: countError } = await this.supabase
      .from('admin_user_roles')
      .select('id', { count: 'exact', head: true })
      .eq('role_id', roleId);

    if (countError) throw countError;

    if (count && count > 0) {
      throw new Error('Cannot delete role that is assigned to users');
    }

    const { error } = await this.supabase
      .from('roles')
      .delete()
      .eq('id', roleId);
    
    if (error) throw error;
  }

  async createUser(email: string, password: string, fullName: string, roleIds: string[] = []) {
    // Create auth user
    const { data: authData, error: authError } = await this.supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } }
    });

    if (authError) throw authError;

    if (authData.user) {
      // Create admin user
      const { error: userError } = await this.supabase
        .from('admin_users')
        .insert({
          email,
          full_name: fullName,
          is_active: true,
          auth_user_id: authData.user.id,
          password_hash: 'managed_by_supabase_auth'
        });
      
      if (userError) throw userError;

      // Assign roles
      if (roleIds && roleIds.length > 0) {
        const assignments = roleIds.map(roleId => ({
          user_id: authData.user!.id,
          role_id: roleId
        }));

        await this.supabase
          .from('admin_user_roles')
          .insert(assignments);
      }
    }
  }

  async updateUser(userId: string, fullName: string, isActive: boolean, roleIds: string[] = []) {
    // Update admin user
    const { error: userError } = await this.supabase
      .from('admin_users')
      .update({ full_name: fullName, is_active: isActive })
      .eq('id', userId);
    
    if (userError) throw userError;

    // Update roles
    await this.supabase
      .from('admin_user_roles')
      .delete()
      .eq('user_id', userId);

    if (roleIds && roleIds.length > 0) {
      const assignments = roleIds.map(roleId => ({
        user_id: userId,
        role_id: roleId
      }));

      await this.supabase
        .from('admin_user_roles')
        .insert(assignments);
    }
  }

  async deleteUser(userId: string) {
    const { error } = await this.supabase
      .from('admin_users')
      .delete()
      .eq('id', userId);
    
    if (error) throw error;
  }

  async getUserById(userId: string) {
    const { data: user, error } = await this.supabase
      .from('admin_users')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return user;
  }
}