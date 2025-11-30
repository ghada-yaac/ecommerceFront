import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/contexts/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(6, 'Mot de passe requis (min 6 caractères)'),
});

const registerSchema = loginSchema.extend({
  nom: z.string().min(2, 'Nom requis'),
  prenom: z.string().min(2, 'Prénom requis'),
  telephone: z.string().optional(),
  adresse: z.string().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;
type RegisterFormData = z.infer<typeof registerSchema>;

const Auth = () => {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onLogin = async (data: LoginFormData) => {
    try {
      setLoading(true);
      await login({ email: data.email, password: data.password });
    } catch (error) {
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async (data: RegisterFormData) => {
    try {
      setLoading(true);
      await register({
        nom: data.nom,
        prenom: data.prenom,
        email: data.email,
        password: data.password,
        telephone: data.telephone,
        adresse: data.adresse,
      });
    } catch (error) {
      console.error('Register error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl text-center">Bienvenue</CardTitle>
          <CardDescription className="text-center">
            Connectez-vous ou créez un compte
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Connexion</TabsTrigger>
              <TabsTrigger value="register">Inscription</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleLoginSubmit(onLogin)} className="space-y-4">
                <div>
                  <Label htmlFor="login-email">Email</Label>
                  <Input
                    id="login-email"
                    type="email"
                    {...registerLogin('email')}
                    placeholder="exemple@email.com"
                  />
                  {loginErrors.email && (
                    <p className="text-sm text-destructive mt-1">
                      {loginErrors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="login-password">Mot de passe</Label>
                  <Input
                    id="login-password"
                    type="password"
                    {...registerLogin('password')}
                    placeholder="••••••••"
                  />
                  {loginErrors.password && (
                    <p className="text-sm text-destructive mt-1">
                      {loginErrors.password.message}
                    </p>
                  )}
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Se connecter
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleSignupSubmit(onRegister)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="signup-prenom">Prénom</Label>
                    <Input
                      id="signup-prenom"
                      {...registerSignup('prenom')}
                      placeholder="Jean"
                    />
                    {signupErrors.prenom && (
                      <p className="text-sm text-destructive mt-1">
                        {signupErrors.prenom.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="signup-nom">Nom</Label>
                    <Input
                      id="signup-nom"
                      {...registerSignup('nom')}
                      placeholder="Dupont"
                    />
                    {signupErrors.nom && (
                      <p className="text-sm text-destructive mt-1">
                        {signupErrors.nom.message}
                      </p>
                    )}
                  </div>
                </div>
                <div>
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    {...registerSignup('email')}
                    placeholder="exemple@email.com"
                  />
                  {signupErrors.email && (
                    <p className="text-sm text-destructive mt-1">
                      {signupErrors.email.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="signup-password">Mot de passe</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    {...registerSignup('password')}
                    placeholder="••••••••"
                  />
                  {signupErrors.password && (
                    <p className="text-sm text-destructive mt-1">
                      {signupErrors.password.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="signup-telephone">Téléphone (optionnel)</Label>
                  <Input
                    id="signup-telephone"
                    {...registerSignup('telephone')}
                    placeholder="0612345678"
                  />
                </div>
                <div>
                  <Label htmlFor="signup-adresse">Adresse (optionnel)</Label>
                  <Input
                    id="signup-adresse"
                    {...registerSignup('adresse')}
                    placeholder="123 Rue de la Paix, Paris"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Créer un compte
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
