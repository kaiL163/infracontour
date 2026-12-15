import { Link } from 'react-router-dom';
import logoutIcon from '../../images/icon/log-out.svg';
import style from './Drawer.module.scss';

const Profile = () => (
  <div className={style.user}>
    <div className={style.user__info}>
      <span className={style.user__avatar} aria-hidden="true">ИИ</span>
      <div>
        <div className={style.user__text}>Иванов И. И.</div>
        <div className={style.user__role}>Диспетчер</div>
      </div>
    </div>
    <Link className={style.link} to="/login" aria-label="Перейти ко входу">
      <img src={logoutIcon} alt="" />
    </Link>
  </div>
);

export default Profile;
