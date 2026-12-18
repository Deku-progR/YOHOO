'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function RegisterPage() {
    const router = useRouter();

    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateForm = () => {
        const newErrors = {};

        if (!firstname.trim()) {
            newErrors.firstname = 'Укажите имя';
        } else if (firstname.trim().length < 2) {
            newErrors.firstname = 'Имя должно содержать не менее 2 символов';
        } else if (firstname.trim().length > 50) {
            newErrors.firstname = 'Имя не должно превышать 50 символов';
        }

        if (!lastname.trim()) {
            newErrors.lastname = 'Укажите фамилию';
        } else if (lastname.trim().length < 2) {
            newErrors.lastname = 'Фамилия должна содержать не менее 2 символов';
        } else if (lastname.trim().length > 50) {
            newErrors.lastname = 'Фамилия не должна превышать 50 символов';
        }

        if (!email.trim()) {
            newErrors.email = 'Укажите адрес электронной почты';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Некорректный адрес электронной почты';
        }

        if (!password) {
            newErrors.password = 'Укажите пароль';
        } else if (password.length < 8) {
            newErrors.password = 'Пароль должен содержать не менее 8 символов';
        } else if (password.length > 128) {
            newErrors.password = 'Слишком длинный пароль';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!validateForm()) return;

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firstname, lastname, email: email.trim().toLowerCase(), password }),
            });

            const data = await response.json().catch(() => ({}));

            if (!response.ok) {
                if (response.status === 409) {
                    toast.error(data.message || 'Этот адрес уже зарегистрирован');
                } else if (data.errors) {
                    const first = data.errors[0]?.message || 'Проверьте введённые данные';
                    toast.error(first);
                } else {
                    toast.error(data.message || 'Не удалось создать аккаунт');
                }
                return;
            }

            toast.success('Аккаунт создан. Выполняется вход...');

            // Адаптируем ту же сессию: пользователь входит сразу после регистрации
            const loginResponse = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
                credentials: 'same-origin',
            });

            if (loginResponse.ok) {
                router.push('/events');
            } else {
                router.push('/login');
            }
        } catch (error) {
            toast.error(error.message || 'Произошла ошибка при регистрации');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-md mx-auto p-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">{"Создать аккаунт"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="firstname">{"Имя"}</Label>
                            <Input
                                type="text"
                                id="firstname"
                                value={firstname}
                                onChange={e => setFirstname(e.target.value)}
                                className={errors.firstname ? 'border-red-500' : ''}
                                placeholder="Ваше имя"
                            />
                            {errors.firstname && <p className="text-red-500 text-sm">{errors.firstname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="lastname">{"Фамилия"}</Label>
                            <Input
                                type="text"
                                id="lastname"
                                value={lastname}
                                onChange={e => setLastname(e.target.value)}
                                className={errors.lastname ? 'border-red-500' : ''}
                                placeholder="Ваша фамилия"
                            />
                            {errors.lastname && <p className="text-red-500 text-sm">{errors.lastname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">{"Электронная почта"}</Label>
                            <Input
                                type="email"
                                id="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className={errors.email ? 'border-red-500' : ''}
                                placeholder="Электронная почта"
                            />
                            {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">{"Пароль"}</Label>
                            <Input
                                type="password"
                                id="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className={errors.password ? 'border-red-500' : ''}
                                placeholder="Пароль (не менее 8 символов)"
                            />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                        </div>

                        <Button type="submit" disabled={isSubmitting} className="w-full">
                            {isSubmitting ? (
                                <>
                                    <svg className="animate-spin h-5 w-5 mr-2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>{"\n                                    Создание аккаунта...\n                                "}
                                </>
                            ) : (
                                "Создать аккаунт"
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}