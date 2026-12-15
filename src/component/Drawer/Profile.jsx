import { shortName, useSession } from '../../utils/demo';
import logoutIcon from '../../images/icon/log-out.svg';
import style from './Drawer.module.scss';

const Profile = () => {
  const { user, logout } = useSession();
  const initials = user.login === 'admin' ? 'АД' : user.name.split(' ').slice(0, 2).map(part => part[0]).join('');
  return (
    <div className={style.user}>
      <div className={style.user__info}>
        <span className={style.user__avatar} aria-hidden="true">{initials}</span>
        <div>
          <div className={style.user__text}>{shortName(user)}</div>
          <div className={style.user__role}>{user.role}</div>
        </div>
      </div>
      <button className={style.link} onClick={logout} aria-label="Выйти">
        <img src={logoutIcon} alt="" />
      </button>
    </div>
  );
};

export default Profile;
