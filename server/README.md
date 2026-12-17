# 추천 서버

익스텐션의 요청을 받아 횟수를 확인하고 Claude Haiku 5.5에 전달합니다. 익스텐션을 쓰기만 할 때는 필요 없습니다.

## 실행

1. `secrets/anthropic_key`에 Anthropic API 키를 넣습니다.
2. `.env`에 서버 사용자의 `id -u`, `id -g` 값을 `APP_UID`, `APP_GID`로 적습니다.
3. 서버를 켭니다.

   ```bash
   mkdir -p data tailscale && docker compose up -d --build
   ```

4. 처음 한 번만 Tailscale에 로그인하고 외부 주소를 엽니다. 설정은 `tailscale/`에 남습니다.

   ```bash
   docker compose exec tunnel tailscale up --hostname=zeta-director
   docker compose exec tunnel tailscale funnel --bg 8000
   ```

5. 익스텐션의 `manifest.json`과 `src/background.js`에 있는 서버 주소를 새 주소로 바꿉니다.

하루 횟수는 `compose.yml`의 `PER_PERSON`(한 사람), `PER_DAY`(전체)로 바꿉니다. 테스트는 `python -m pytest`로 실행합니다.
