'use client';

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Shield, X } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

// Define types for better TypeScript support
type Role = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
};

type Permission = {
  id: string;
  name: string;
  description: string | null;
};

type RoleWithPermissions = Role & {
  permissions: Permission[];
};

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<RoleWithPermissions | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [error, setError] = useState('');
  const supabase = createClient();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Load roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('roles')
        .select('*')
        .order('name');
      
      if (rolesError) throw rolesError;
      setRoles(rolesData || []);

      // Load permissions
      const { data: permissionsData, error: permissionsError } = await supabase
        .from('permissions')
        .select('*')
        .order('name');
      
      if (permissionsError) throw permissionsError;
      setPermissions(permissionsData || []);
      
    } catch (err: any) {
      console.error('Error loading data:', err);
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const loadRolePermissions = async (roleId: string): Promise<Permission[]> => {
    try {
      const { data, error } = await supabase
        .from('role_permissions')
        .select('permissions(*)')
        .eq('role_id', roleId);
      
      if (error) throw error;
      return data?.map((rp: any) => rp.permissions).filter(Boolean) || [];
    } catch (err) {
      console.error('Error loading role permissions:', err);
      return [];
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    try {
      setError('');
      
      // Check if role has users assigned
      const { count, error: checkError } = await supabase
        .from('admin_user_roles')
        .select('*', { count: 'exact', head: true })
        .eq('role_id', roleId);
      
      if (checkError) throw checkError;
      
      if (count && count > 0) {
        setError('Cannot delete role that is assigned to users');
        return;
      }
      
      const { error: deleteError } = await supabase
        .from('roles')
        .delete()
        .eq('id', roleId);
      
      if (deleteError) throw deleteError;
      
      await loadData();
      setShowDeleteConfirm(null);
    } catch (err: any) {
      console.error('Error deleting role:', err);
      setError(err.message || 'Failed to delete role');
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Role Management</h1>
          <p className="mt-2 text-slate-600">Manage roles and permissions for admin users</p>
        </div>
        <button
          onClick={() => {
            setSelectedRole(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create Role
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
          <button 
            onClick={() => setError('')} 
            className="float-right text-red-500 hover:text-red-700"
          >
            ×
          </button>
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
          <p className="mt-2 text-slate-500">Loading roles...</p>
        </div>
      ) : roles.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-lg border border-slate-200">
          <Shield className="h-12 w-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-500">No roles created yet</p>
          <button
            onClick={() => {
              setSelectedRole(null);
              setShowModal(true);
            }}
            className="mt-3 text-indigo-600 hover:text-indigo-700"
          >
            Create your first role →
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => (
            <div key={role.id} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition-shadow">
              <div className="mb-4 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-indigo-100 p-2">
                    <Shield className="h-5 w-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{role.name}</h3>
                    {role.description && (
                      <p className="text-sm text-slate-500 line-clamp-2">{role.description}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={async () => {
                      const rolePermissions = await loadRolePermissions(role.id);
                      setSelectedRole({ ...role, permissions: rolePermissions });
                      setShowModal(true);
                    }}
                    className="text-indigo-600 hover:text-indigo-900 p-1 transition-colors"
                    aria-label="Edit role"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(role.id)}
                    className="text-red-600 hover:text-red-900 p-1 transition-colors"
                    aria-label="Delete role"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <RoleModal
          role={selectedRole}
          permissions={permissions}
          onClose={() => {
            setShowModal(false);
            setSelectedRole(null);
          }}
          onRefresh={loadData}
          onError={setError}
        />
      )}

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h2 className="text-xl font-bold mb-4">Confirm Delete</h2>
            <p className="mb-6 text-slate-600">
              Are you sure you want to delete this role? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button 
                onClick={() => setShowDeleteConfirm(null)} 
                className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={() => handleDeleteRole(showDeleteConfirm)} 
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Role Modal Component
function RoleModal({ 
  role, 
  permissions, 
  onClose, 
  onRefresh,
  onError 
}: { 
  role: RoleWithPermissions | null;
  permissions: Permission[];
  onClose: () => void;
  onRefresh: () => void;
  onError: (error: string) => void;
}) {
  const [name, setName] = useState(role?.name || '');
  const [description, setDescription] = useState(role?.description || '');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    if (role?.permissions) {
      setSelectedPermissions(role.permissions.map((p: Permission) => p.id));
    }
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      onError('Role name is required');
      return;
    }
    
    setLoading(true);
    
    try {
      if (role) {
        // Update existing role
        const { error: updateError } = await supabase
          .from('roles')
          .update({ name: name.trim(), description: description.trim() || null })
          .eq('id', role.id);
        
        if (updateError) throw updateError;

        // Delete existing permissions
        const { error: deleteError } = await supabase
          .from('role_permissions')
          .delete()
          .eq('role_id', role.id);
        
        if (deleteError) throw deleteError;

        // Add new permissions
        if (selectedPermissions.length > 0) {
          const assignments = selectedPermissions.map((pid: string) => ({
            role_id: role.id,
            permission_id: pid
          }));
          
          const { error: insertError } = await supabase
            .from('role_permissions')
            .insert(assignments);
          
          if (insertError) throw insertError;
        }
      } else {
        // Create new role
        const { data: newRole, error: createError } = await supabase
          .from('roles')
          .insert({ name: name.trim(), description: description.trim() || null })
          .select()
          .single();

        if (createError) throw createError;

        // Add permissions
        if (selectedPermissions.length > 0 && newRole) {
          const assignments = selectedPermissions.map((pid: string) => ({
            role_id: newRole.id,
            permission_id: pid
          }));
          
          const { error: insertError } = await supabase
            .from('role_permissions')
            .insert(assignments);
          
          if (insertError) throw insertError;
        }
      }

      await onRefresh();
      onClose();
    } catch (err: any) {
      console.error('Error saving role:', err);
      onError(err.message || 'Failed to save role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl my-8 mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">{role ? 'Edit Role' : 'Create Role'}</h2>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-slate-600 transition-colors"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Role Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="e.g., Content Manager"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
          
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1 text-slate-700">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What does this role do?"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium mb-2 text-slate-700">
              Permissions ({selectedPermissions.length} selected)
            </label>
            <div className="max-h-96 overflow-y-auto border border-slate-200 rounded-lg p-4 bg-slate-50">
              {permissions.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-4">No permissions available</p>
              ) : (
                <div className="space-y-2">
                  {permissions.map((permission) => (
                    <label 
                      key={permission.id} 
                      className="flex items-start gap-2 p-2 hover:bg-white rounded cursor-pointer transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={selectedPermissions.includes(permission.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedPermissions([...selectedPermissions, permission.id]);
                          } else {
                            setSelectedPermissions(selectedPermissions.filter((id: string) => id !== permission.id));
                          }
                        }}
                        className="mt-0.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium text-slate-700">{permission.name}</div>
                        {permission.description && (
                          <div className="text-xs text-slate-500">{permission.description}</div>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading || !name.trim()} 
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Saving...' : (role ? 'Update Role' : 'Create Role')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}