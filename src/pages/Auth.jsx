import { useForm, Controller } from 'react-hook-form';
import Brand from '../component/Brand/Brand';
import s from './Auth.module.scss';

export const Auth = () => {
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm();

  const onSubmit = () => {
    setError('root', { message: 'Вход пока недоступен.' });
  };

  const message = errors.login?.message || errors.password?.message || errors.root?.message;

  return (
    <div className={s.container}>
      <div className={s.card}>
        <div className={s.logoWrapper}>
          <Brand />
        </div>

        <h1 className={s.title}>Вход в систему</h1>

        <form onSubmit={handleSubmit(onSubmit)} className={s.form}>
          <div className={s.inputGroup}>
            <label htmlFor="login" className={s.label}>
              Логин
            </label>
            <Controller
              name="login"
              control={control}
              rules={{ required: 'Логин обязателен' }}
              render={({ field }) => (
                <input
                  {...field}
                  id="login"
                  type="text"
                  value={field.value ?? ''}
                  placeholder="ivanov.i"
                  autoComplete="username"
                  aria-invalid={Boolean(errors.login)}
                  aria-describedby={errors.login ? 'login-message' : undefined}
                  className={s.input}
                />
              )}
            />
          </div>

          <div className={s.inputGroup}>
            <label htmlFor="password" className={s.label}>
              Пароль
            </label>
            <Controller
              name="password"
              control={control}
              rules={{
                required: 'Пароль обязателен',
                minLength: {
                  value: 6,
                  message: 'Пароль должен быть не менее 6 символов',
                },
              }}
              render={({ field }) => (
                <input
                  {...field}
                  id="password"
                  type="password"
                  placeholder="Введите пароль"
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password && !errors.login ? 'login-message' : undefined}
                  className={s.input}
                />
              )}
            />
          </div>

          <div id="login-message" className={s.error} aria-live="polite">
            {message}
          </div>

          <button type="submit" className={s.submitButton}>
            Войти
          </button>
        </form>

        <div className={s.notice}>
          Учётные записи создаёт администратор. После 5 неудачных попыток вход блокируется на 15 минут.
        </div>
      </div>
    </div>
  );
};
